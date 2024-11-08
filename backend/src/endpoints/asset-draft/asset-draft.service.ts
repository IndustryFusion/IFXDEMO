import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { CreateAssetDraftDto } from './dto/asset-draft.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AssetDraft } from '../schemas/asset-draft.schema';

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
      throw new InternalServerErrorException(`Failed to create asset draft: ${err.message}`);
    }
  }

  async findAllByCompanyIfricId(company_ifric_id: string) {
    try {
      return await this.assetDraftModel.find({company_ifric_id});
    } catch(err) {
      throw new NotFoundException(`falied to fetch asset draft by company_ifric_id: ${err.message}`);
    }
  }

  async findById(id: string) {
    try {
      return await this.assetDraftModel.findById(id);
    } catch(err) {
      throw new NotFoundException(`falied to fetch asset draft by id: ${err.message}`);
    }
  }

  async findByName(draft_name: string) {
    try {
      return await this.assetDraftModel.find({draft_name});
    } catch(err) {
      throw new NotFoundException(`falied to fetch asset draft by name: ${err.message}`);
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
      throw new NotFoundException(`falied to update asset draft by name: ${err.message}`);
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
      throw new NotFoundException(`falied to update asset draft by id: ${err.message}`);
    }
  }

  async deleteById(_id: string) {
    try {
      return await this.assetDraftModel.deleteOne({_id});
    } catch(err) {
      throw new InternalServerErrorException(`falied to delete asset draft by id: ${err.message}`);
    }
  }
  async deleteByName(draft_name: string) {
    try {
      return await this.assetDraftModel.deleteOne({draft_name});
    } catch(err) {
      throw new InternalServerErrorException(`falied to delete asset draft by name: ${err.message}`);
    }
  }
}
