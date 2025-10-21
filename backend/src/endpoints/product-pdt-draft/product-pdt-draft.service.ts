import { Injectable } from '@nestjs/common';
import { CreateProductPDTDraftDto } from './dto/product-pdt-draft.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ProductPDTDraft } from '../schemas/product-pdt-draft.schema';
import { HttpException, HttpStatus } from '@nestjs/common';
import * as moment from 'moment';

@Injectable()
export class ProductPdtDraftService {
  constructor(
    @InjectModel(ProductPDTDraft.name)
    private productPdtModel: Model<ProductPDTDraft>,
  ){}


  async create(data: CreateProductPDTDraftDto) {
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
      
      // 2. If productName exists
      let alreadyExists = false;
      if(productName) {
        const existing = await this.productPdtModel.findOne({
          draft_name: productName,
          company_ifric_id: data.company_ifric_id,
        });
        if (existing) {
        /* return {
            alreadyExists: true,
            draft: existing,
          }; */
          alreadyExists = true;
          productName = `${productName}_${Math.floor(Math.random() * 9000)}_ad`;
        }
      } else {
        productName = `draft_${Math.random() * 9000}_ad`;
      }
      
      const modelDraftData = new this.productPdtModel({
        draft_type: "ProductPDTDraft",
        type: data.type,
        draft_name: productName,
        company_ifric_id: data.company_ifric_id,
        created_at: new Date(),
        properties: data.properties,
        meta_data: {
          created_at: new Date(),
          created_by: data.user_email,
          updated_at: new Date(),
          updated_by: data.user_email
        }
      })

      const response = await modelDraftData.save();
      return {
        alreadyExists,
        draft: response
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
      return await this.productPdtModel.aggregate([
        { 
          $match: { 
            company_ifric_id, 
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
      return await this.productPdtModel.distinct('type', { company_ifric_id });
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
      return await this.productPdtModel.findById(id);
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
      return await this.productPdtModel.find({draft_name});
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async updateByName(draft_name: string, data: CreateProductPDTDraftDto) {
    try {
      const checkNameResponse = await this.productPdtModel.find({draft_name, company_ifric_id: data.company_ifric_id});
      if(checkNameResponse.length) {
        return await this.productPdtModel.findOneAndUpdate(
          { draft_name, company_ifric_id: data.company_ifric_id },
          { $set: { properties:data.properties, "meta_data.updated_at": new Date(), "meta_data.updated_by": data.user_email } },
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

  async updateById(id: string, data: CreateProductPDTDraftDto) {
    try {
      const checkNameResponse = await this.productPdtModel.findById(id);
      if(checkNameResponse) {
        return await this.productPdtModel.findByIdAndUpdate(
          id,
          { properties: data.properties,
            draft_name: data.draft_name, // added to update draft name from frontend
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
      return await this.productPdtModel.deleteOne({_id});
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
      return await this.productPdtModel.deleteOne({company_ifric_id, draft_name});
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

  async deleteProductDrafts(data: Record<string, any>[]) {
    try {
      const productDraftIds = data.map((value) => value._id);
      return await this.productPdtModel.deleteMany({_id: {$in: productDraftIds}});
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
