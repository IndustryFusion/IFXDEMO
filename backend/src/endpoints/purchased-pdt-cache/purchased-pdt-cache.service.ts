import { ConsoleLogger, Injectable } from '@nestjs/common';
import { CreatePurchasedPdtCacheDto, UpdatePurchasedPdtCacheDto } from './dto/purchased-pdt-cache.dto';
import { InjectModel } from '@nestjs/mongoose';
import { PurchasedPdtCache } from '../schemas/purchased-pdt-cache.schema';
import { PdtAssetCache } from '../schemas/pdt-asset-cache.schema';
import { HttpException, HttpStatus } from '@nestjs/common';
import { Model } from 'mongoose';

@Injectable()
export class PurchasedPdtCacheService {
  constructor(
    @InjectModel(PurchasedPdtCache.name)
    private readonly purchasedPdtCacheModel: Model<PurchasedPdtCache>,
    @InjectModel(PdtAssetCache.name)
    private readonly pdtAssetCacheModel: Model<PdtAssetCache>,
  ){}
  async create(company_ifric_id: string, asset_ifric_id: string, asset_cert_valid: boolean, user_email: string) {
    try {
      const schemaKeys = Object.keys(this.purchasedPdtCacheModel.schema.obj);
      const assetCacheData = await this.pdtAssetCacheModel.find({id: asset_ifric_id});
      if(!assetCacheData.length) {
        throw new HttpException("No Product found with the id", HttpStatus.NOT_FOUND);
      }

      const rawAsset = assetCacheData[0].toObject();
      // Filter data to match schema keys
      const filteredData = Object.keys(rawAsset)
      .filter(key => schemaKeys.includes(key))
      .reduce((obj, key) => {
        obj[key] = rawAsset[key];
        return obj;
      }, {} as Partial<CreatePurchasedPdtCacheDto>);

      filteredData.company_ifric_id = company_ifric_id;
      filteredData.asset_category = rawAsset.asset_category ?? rawAsset.type.split("/").pop();
      filteredData.asset_cert_valid = asset_cert_valid;
      filteredData.isCacheUpdated = true;
      const now = new Date();
      filteredData.meta_data = {
        created_at: now,
        created_by: "purchased",
        updated_at: now,
        updated_by: user_email
      }

      // Save to MongoDB
      const product = new this.purchasedPdtCacheModel(filteredData);
      return await product.save();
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

  async findAll(company_ifric_id: string) {
    try {
      return await this.purchasedPdtCacheModel.find({company_ifric_id, isCacheUpdated: true });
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
