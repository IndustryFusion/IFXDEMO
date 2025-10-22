import { Injectable } from '@nestjs/common';
import { CreateModelPdtDraftDto } from './dto/model-pdt-draft.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ModelPDTDraft } from '../schemas/model-pdt-draft.schema';
import { HttpException, HttpStatus } from '@nestjs/common';
import * as moment from 'moment';

@Injectable()
export class ModelPdtDraftService {
  constructor(
    @InjectModel(ModelPDTDraft.name)
    private modelPdtDraftModel: Model<ModelPDTDraft>,
  ){}

 
  async create (data: CreateModelPdtDraftDto) {
    try {
      let productName : string | null = null;
      if(data.properties.product_name) {
        if(typeof data.properties.product_name === 'object') {
          for (const [key, element] of Object.entries(data.properties.product_name as Record<string, { default: boolean; value: string }>)) {
            if(element.default === true) {
              productName = element.value;
              break;
            }
          }
        } else {
          productName = data.properties.product_name;
        }
      }

      // if product name exist 
      let alreadyExists = false;
      if(productName) {
        const existing = await this.modelPdtDraftModel.findOne({
          draft_name: productName,
          company_ifric_id: data.company_ifric_id,
        });
        if (existing) {
          alreadyExists = true;
          productName = `${productName}_${Math.floor(Math.random() * 9000)}_md`;
        }
      } else {
        productName = `draft_${Math.random() * 9000}_md`;
      }
      const modelDraftData = new this.modelPdtDraftModel({
        draft_type: "ModelPDTDraft",
        type: data.type,
        draft_name: productName,
        company_ifric_id: data.company_ifric_id,
        created_at: new Date(),
        properties: data.properties,
        meta_data: {
          created_at: new Date(),
          created_by: data.user_email,
          updated_at: new Date(),
          updated_by:data.user_email,
        }
      })
      const response = await modelDraftData.save();
      return {
        alreadyExists,
        draft : response
      }
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async findAllByCompanyIfricId(company_ifric_id: string) {
    try {
      return await this.modelPdtDraftModel.aggregate([
        { 
          $match: { 
            company_ifric_id
          }
        },
        { 
          $sort: { "meta_data.created_at": -1 } 
        },
        {
          $addFields: {
            "meta_data.created_at": { 
              $dateToString: { format: "%Y-%m-%d", date: "$meta_data.created_at" }
            },
            "meta_data.updated_at": { 
              $dateToString: { format: "%Y-%m-%d", date: "$meta_data.updated_at" }
            }
          }
        }
      ]);
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async findUniqueTypes(company_ifric_id: string) {
    try {
      return await this.modelPdtDraftModel.distinct('type', { company_ifric_id });
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async findById(id: string) {
    try {
      return await this.modelPdtDraftModel.findById(id);
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async findByName(draft_name: string) {
    try {
      return await this.modelPdtDraftModel.find({draft_name});
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async updateByName(draft_name: string, data: CreateModelPdtDraftDto) {
    try {
      const checkNameResponse = await this.modelPdtDraftModel.find({draft_name, company_ifric_id: data.company_ifric_id});
      if(checkNameResponse.length) {
        return await this.modelPdtDraftModel.findOneAndUpdate(
          { draft_name },
          { $set: { properties:data.properties , "meta_data.updated_at": new Date(), "meta_data.updated_by": data.user_email } },
          { new : true }
        );
      } else {
        return await this.create(data);
      }
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async updateById(id: string, data: CreateModelPdtDraftDto) {
    try {
      const checkNameResponse = await this.modelPdtDraftModel.findById(id);
      if(checkNameResponse) {
        let newDraftname = data.draft_name; 
        if(checkNameResponse.draft_name !== data.draft_name)
        { 
          const checkDraftPresent = await this.modelPdtDraftModel.find({draft_name: data.draft_name});
          if(checkDraftPresent.length){
            newDraftname = `${data.draft_name}_${Math.random() * 9000}_md`;
          }
        }
        return await this.modelPdtDraftModel.findByIdAndUpdate(
          id,
          { properties: data.properties,
            draft_name: newDraftname, 
            'meta_data.updated_at': new Date(),
            'meta_data.updated_by': data.user_email,
           },
          { new : true }
        );
      } else {
        return await this.create(data);
      }
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async deleteById(_id: string) {
    try {
      return await this.modelPdtDraftModel.deleteOne({_id});
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async deleteByName(company_ifric_id: string, draft_name: string) {
    try {
      return await this.modelPdtDraftModel.deleteOne({company_ifric_id, draft_name});
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async bulkDelete(company_ifric_id: string, modelDraftIds: Record<string, any>[]) {
    try {
      return await this.modelPdtDraftModel.deleteMany({company_ifric_id, _id: {$in: modelDraftIds}});
    } catch(error) {
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }
}
