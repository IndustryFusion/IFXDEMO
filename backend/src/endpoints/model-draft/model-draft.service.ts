import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { CreateModelDraftDto } from './dto/model-draft.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ModelDraft } from '../schemas/model-draft.schema';
import { HttpException, HttpStatus } from '@nestjs/common';
import * as moment from 'moment';

@Injectable()
export class ModelDraftService {
  constructor(
    @InjectModel(ModelDraft.name)
    private modelDraftModel: Model<ModelDraft>,
  ){}

 
  async create (data: CreateModelDraftDto) {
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

      // if product name exist check if already present and add random number if exist
      if(productName) {
        const draftData = await this.modelDraftModel.find({draft_name: productName});
        if(draftData.length) {
          productName = `${productName}_${Math.random() * 9000}_md`;
        }
      } else {
        productName = `draft_${Math.random() * 9000}_md`;
      }
      const modelDraftData = new this.modelDraftModel({
        draft_type: "model",
        type: data.type,
        draft_name: productName,
        company_ifric_id: data.company_ifric_id,
        created_at: new Date(),
        properties: data.properties,
        meta_data: {
          created_at: moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
          updated_at: moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
        }
      })
      return await modelDraftData.save();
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
      return await this.modelDraftModel.find({company_ifric_id});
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
      return await this.modelDraftModel.findById(id);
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
      return await this.modelDraftModel.find({draft_name});
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async updateByName(draft_name: string, data: CreateModelDraftDto) {
    try {
      const checkNameResponse = await this.modelDraftModel.find({draft_name});
      if(checkNameResponse.length) {
        return await this.modelDraftModel.findOneAndUpdate(
          { draft_name },
          { $set: { properties:data.properties, "meta_data.updated_at": moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]") } },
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

  async updateById(id: string, data: CreateModelDraftDto) {
    try {
      const checkNameResponse = await this.modelDraftModel.findById(id);
      if(checkNameResponse) {
        return await this.modelDraftModel.findByIdAndUpdate(
          id,
          { properties: data.properties,
            draft_name: data.draft_name, 
            created_at: new Date() ,    
            "meta_data.updated_at": moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]")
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
      return await this.modelDraftModel.deleteOne({_id});
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async deleteByName(company_ifric_id: string, draft_name: string) {
    try {
      return await this.modelDraftModel.deleteOne({company_ifric_id, draft_name});
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async deleteModelDrafts(data: Record<string, any>[]) {
    try {
      const modelDraftIds = data.map((value) => value._id);
      return await this.modelDraftModel.deleteMany({_id: {$in: modelDraftIds}});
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
