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
      if(productName) {
        const existing = await this.productPdtModel.findOne({
          draft_name: productName,
          company_ifric_id: data.company_ifric_id,
        });
        if (existing) {
          return {
            alreadyExists: true,
            draft: existing,
          };
        }
      } else {
        productName = `draft_${Math.random() * 9000}_ad`;
      }
      
      const modelDraftData = new this.productPdtModel({
        draft_type: "ProductPDTDraft",
        type: data.type,
        draft_name: productName,
        company_ifric_id: data.company_ifric_id,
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
      return await this.productPdtModel.find({company_ifric_id});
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

  async updateById(id: string, data: CreateProductPDTDraftDto) {
    try {
      const checkNameResponse = await this.productPdtModel.findById(id);
      if(checkNameResponse) {
        return await this.productPdtModel.findByIdAndUpdate(
          id,
          { properties: data.properties,
            draft_name: data.draft_name, // added to update draft name from frontend
            'meta_data.updated_at': moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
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

  async archive(company_ifric_id: string, draft_name: string) {
    try {
      return await this.productPdtModel.updateOne({company_ifric_id, draft_name}, {archived: true}, {new: true, upsert: true})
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

  async unArchive(company_ifric_id: string, draft_name: string) {
    try {
      return await this.productPdtModel.updateOne({company_ifric_id, draft_name}, {archived: false}, {new: true, upsert: true})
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
}
