import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { CreateAssetDraftDto } from './dto/asset-draft.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AssetDraft } from '../schemas/asset-draft.schema';
import { HttpException, HttpStatus } from '@nestjs/common';
import * as moment from 'moment';

@Injectable()
export class AssetDraftService {
  constructor(
    @InjectModel(AssetDraft.name)
    private assetDraftModel: Model<AssetDraft>,
  ){}

  async create(data: CreateAssetDraftDto) {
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
        const draftData = await this.assetDraftModel.find({draft_name: productName});
        if(draftData.length) {
          productName = `${productName}_${Math.random() * 9000}_ad`;
        }
      } else {
        productName = `draft_${Math.random() * 9000}_ad`;
      }
      
      const modelDraftData = new this.assetDraftModel({
        draft_type: "asset",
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
      return await this.assetDraftModel.find({company_ifric_id});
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
      return await this.assetDraftModel.findById(id);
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
      return await this.assetDraftModel.find({draft_name});
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async updateByName(draft_name: string, data: CreateAssetDraftDto) {
    try {
      const checkNameResponse = await this.assetDraftModel.find({draft_name});
      if(checkNameResponse.length) {
        return await this.assetDraftModel.findOneAndUpdate(
          { draft_name },
          { $set: { properties: data.properties, "meta_data.updated_at": moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]") } },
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

  async updateById(id: string, data: CreateAssetDraftDto) {
    try {
      const checkNameResponse = await this.assetDraftModel.findById(id);
      if(checkNameResponse) {
        return await this.assetDraftModel.findByIdAndUpdate(
          id,
          { properties: data.properties,
            draft_name: data.draft_name,
            created_at: new Date(),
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
      return await this.assetDraftModel.deleteOne({_id});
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
      return await this.assetDraftModel.deleteOne({company_ifric_id, draft_name});
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async deleteAssetDrafts(data: Record<string, any>[]) {
    try {
      const assetDraftIds = data.map((value) => value._id);
      return await this.assetDraftModel.deleteMany({_id: {$in: assetDraftIds}});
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
