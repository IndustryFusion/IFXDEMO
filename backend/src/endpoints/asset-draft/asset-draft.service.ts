import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { CreateAssetDraftDto } from './dto/asset-draft.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AssetDraft } from '../schemas/asset-draft.schema';
import { HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class AssetDraftService {
  constructor(
    @InjectModel(AssetDraft.name)
    private assetDraftModel: Model<AssetDraft>,
  ){}

  async create(data: CreateAssetDraftDto) {
    try {
      const modelDraftData = new this.assetDraftModel({
        draft_type: "asset",
        type: data.type,
        draft_name: data.properties.product_name ? data.properties.product_name : `draft_${Math.random() * 9000}_ad`,
        company_ifric_id: data.company_ifric_id,
        created_at: new Date(),
        properties: data.properties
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
          { $set: { properties:data.properties } },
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
            created_at: new Date() 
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
  async deleteByName(draft_name: string) {
    try {
      return await this.assetDraftModel.deleteOne({draft_name});
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }
}
