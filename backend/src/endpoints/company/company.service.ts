import { Injectable } from '@nestjs/common';
import { PdtAssetCache } from '../schemas/pdt-asset-cache.schema';
import { PDTModel } from '../schemas/pdt-model.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HttpException, HttpStatus } from '@nestjs/common';
import { Request } from 'express';
import axios from 'axios';
import { PurchasedPdtCache } from '../schemas/purchased-pdt-cache.schema';

@Injectable()
export class CompanyService {
  constructor(
    @InjectModel(PdtAssetCache.name)
    private readonly pdtAssetCacheModel: Model<PdtAssetCache>,
    @InjectModel(PDTModel.name)
    private pdtModel: Model<PDTModel>,
    @InjectModel(PurchasedPdtCache.name)
    private purchasedPdtCache: Model<PurchasedPdtCache>,
  ){}

  private readonly registryUrl = process.env.IFRIC_REGISTRY_BACKEND_URL;

  async companyProductAndModels (companyName: string, req: Request) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const companyResponse = await axios.get(`${this.registryUrl}/auth/get-company-details-by-name/${companyName}`,{headers: registryHeaders});
      if(companyResponse.data.length) {
        const company_ifric_id = companyResponse.data[0].company_ifric_id;
        const assetData = await this.pdtAssetCacheModel.aggregate([
          { $match: { company_ifric_id, isPDT: true } },
          {
            $group: {
              _id: "$type",
              doc: { $first: "$$ROOT" } 
            }
          },
          {
            $replaceRoot: { newRoot: "$doc" } 
          },
          { 
            $sort: { "_id": -1, "meta_data.created_at": -1 }
          },
          {
            $project: {
              _id: 1, 
              template_type: "$type",
              template_name: {
                $ifNull: [
                  "$asset_category",
                  { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }
                ]
              },
              company_name: { $literal: companyResponse.data[0].company_name }
            }
          }
        ]);

        const modelData = await this.pdtModel.aggregate([
          { $match: { company_id: company_ifric_id, isPDT: true } },
          {
            $group: {
              _id: "$product_name",
              doc: { $first: "$$ROOT" } 
            }
          },
          {
            $replaceRoot: { newRoot: "$doc" } 
          },
          { 
            $sort: { "_id": -1, "meta_data.created_at": -1 }
          },
          {
            $project: {
              _id: 1, 
              model_name: "$product_name",
              product_type: "$type",
              product_category: "$properties.asset_category",
              product_image: { $ifNull: [ "$properties.product_image", null ] },
              company_name: { $literal: companyResponse.data[0].company_name }
            }
          }
        ]);
        return {
          company_name: { $literal: companyResponse.data[0].company_name },
          assetData,
          modelData
        }
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async companyFilteredProducts (company_ifric_id: string, option: string, value: string, count: number, req: Request) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const companyResponse = await axios.get(
        `${this.registryUrl}/auth/get-company-details/${company_ifric_id}`,
        { headers: registryHeaders }
      );

      if(option === "type") {
        const assetCacheData = await this.pdtAssetCacheModel.aggregate([
          { $match: { company_ifric_id, type: atob(value), isPDT: true } },
          { 
            $sort: { "_id": -1, "meta_data.created_at": -1 }
          },
          { $skip: count - 20 },
          { $limit: 20 },
          {
            $project: {
              company_ifric_id: 1,
              asset_serial_number: 1,
              product_name: 1,
              id: 1,
              product_image: 1,
              product_type: "$type",
              asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
              company_name: { $literal: companyResponse.data?.[0]?.company_name ?? "" } 
            }
          }
        ]);

        const purchasedPdtCacheData = await this.purchasedPdtCache.aggregate([
          { $match: { company_ifric_id, type: atob(value) } },
          { 
            $sort: { "_id": -1, "meta_data.created_at": -1 }
          },
          { $skip: count - 20 },
          { $limit: 20 },
          {
            $project: {
              company_ifric_id: 1,
              asset_serial_number: 1,
              product_name: 1,
              id: 1,
              product_image: 1,
              product_type: "$type",
              asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
              company_name: { $literal: companyResponse.data?.[0]?.company_name ?? "" } 
            }
          }
        ]);

        return [ ...assetCacheData, ...purchasedPdtCacheData ];
      } else if(option === "name") {
        const assetCacheData = await this.pdtAssetCacheModel.aggregate([
          { $match: { company_ifric_id, product_name: value, isPDT: true } },
          { 
            $sort: { "_id": -1, "meta_data.created_at": -1 }
          },
          { $skip: count - 20 },
          { $limit: 20 },
          {
            $project: {
              company_ifric_id: 1,
              asset_serial_number: 1,
              product_name: 1,
              id: 1,
              product_image: 1,
              product_type: "$type",
              asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
              company_name: { $literal: companyResponse.data?.[0]?.company_name ?? "" } 
            }
          }
        ]);

        const purchasedPdtCacheData = await this.purchasedPdtCache.aggregate([
          { $match: { company_ifric_id, product_name: value } },
          { 
            $sort: { "_id": -1, "meta_data.created_at": -1 }
          },
          { $skip: count - 20 },
          { $limit: 20 },
          {
            $project: {
              company_ifric_id: 1,
              asset_serial_number: 1,
              product_name: 1,
              id: 1,
              product_image: 1,
              product_type: "$type",
              asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
              company_name: { $literal: companyResponse.data?.[0]?.company_name ?? "" } 
            }
          }
        ]);
        return [ ...assetCacheData, ...purchasedPdtCacheData ];
      } else {
        const assetCacheData = await this.pdtAssetCacheModel.aggregate([
          { $match: { company_ifric_id, isPDT: true } },
          { 
            $sort: { "_id": -1, "meta_data.created_at": -1 }
          },
          { $skip: count - 20 },
          { $limit: 20 },
          {
            $project: {
              company_ifric_id: 1,
              asset_serial_number: 1,
              product_name: 1,
              id: 1,
              product_image: 1,
              product_type: "$type",
              asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
              company_name: { $literal: companyResponse.data?.[0]?.company_name ?? "" } 
            }
          }
        ]);
        
        const purchasedPdtCacheData = await this.purchasedPdtCache.aggregate([
          { $match: { company_ifric_id } },
          { 
            $sort: { "_id": -1, "meta_data.created_at": -1 }
          },
          { $skip: count - 20 },
          { $limit: 20 },
          {
            $project: {
              company_ifric_id: 1,
              asset_serial_number: 1,
              product_name: 1,
              id: 1,
              product_image: 1,
              product_type: "$type",
              asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
              company_name: { $literal: companyResponse.data?.[0]?.company_name ?? "" } 
            }
          }
        ]);
        
        return [ ...assetCacheData, ...purchasedPdtCacheData ];
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async getProductsByManufacturer (current_company_ifric_id: string, manufacturer_company_ifric_id: string, manufacturer_company_name: string, option: string, value: string, count: number, req: Request) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };

      if(current_company_ifric_id === manufacturer_company_ifric_id) {
        if(option === "type") {
          return await this.pdtAssetCacheModel.aggregate([
            { $match: { company_ifric_id: current_company_ifric_id, type: atob(value), isPDT: true } },
            { 
              $sort: { "_id": -1, "meta_data.created_at": -1 }
            },
            { $skip: count - 20 },
            { $limit: 20 },
            {
              $project: {
                company_ifric_id: 1,
                asset_serial_number: 1,
                product_name: 1,
                id: 1,
                product_image: 1,
                product_type: "$type",
                asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
                company_name: { $literal: manufacturer_company_name } 
              }
            }
          ]);
        } else if(option === "name") {
          return await this.pdtAssetCacheModel.aggregate([
            { $match: { company_ifric_id: current_company_ifric_id, product_name: value, isPDT: true } },
            { 
              $sort: { "_id": -1, "meta_data.created_at": -1 }
            },
            { $skip: count - 20 },
            { $limit: 20 },
            {
              $project: {
                company_ifric_id: 1,
                asset_serial_number: 1,
                product_name: 1,
                id: 1,
                product_image: 1,
                product_type: "$type",
                asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
                company_name: { $literal: manufacturer_company_name } 
              }
            }
          ]);
        } else if(option === "all") {
          return await this.pdtAssetCacheModel.aggregate([
            { $match: { company_ifric_id: current_company_ifric_id, isPDT: true } },
            { 
              $sort: { "_id": -1, "meta_data.created_at": -1 }
            },
            { $skip: count - 20 },
            { $limit: 20 },
            {
              $project: {
                company_ifric_id: 1,
                asset_serial_number: 1,
                product_name: 1,
                id: 1,
                product_image: 1,
                product_type: "$type",
                asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
                company_name: { $literal: manufacturer_company_name } 
              }
            }
          ]);
        }
      } else {
        const companyTwinResponse = await axios.get(
          `${this.registryUrl}/auth/get-manufacturer-owner-asset/${manufacturer_company_ifric_id}/${current_company_ifric_id}`,
          { headers: registryHeaders }
        );

        if(companyTwinResponse.data.length) {
          const assetIds = companyTwinResponse.data
            .map(twinData => twinData.asset_ifric_id);
          
          if(option === "type") {
            return await this.purchasedPdtCache.aggregate([
              { $match: { company_ifric_id: current_company_ifric_id, type: atob(value), id: { $in: assetIds } } },
              { 
                $sort: { "_id": -1, "meta_data.created_at": -1 }
              },
              { $skip: count - 20 },
              { $limit: 20 },
              {
                $project: {
                  company_ifric_id: 1,
                  asset_serial_number: 1,
                  product_name: 1,
                  id: 1,
                  product_image: 1,
                  product_type: "$type",
                  asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
                  company_name: { $literal: manufacturer_company_name } 
                }
              }
            ]);
          } else if(option === "name") {
            return await this.purchasedPdtCache.aggregate([
              { $match: { company_ifric_id: current_company_ifric_id, product_name: value, id: { $in: assetIds } } },
              { 
                $sort: { "_id": -1, "meta_data.created_at": -1 }
              },
              { $skip: count - 20 },
              { $limit: 20 },
              {
                $project: {
                  company_ifric_id: 1,
                  asset_serial_number: 1,
                  product_name: 1,
                  id: 1,
                  product_image: 1,
                  product_type: "$type",
                  asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
                  company_name: { $literal: manufacturer_company_name } 
                }
              }
            ]);
          } else if(option === "all") {
            return await this.purchasedPdtCache.aggregate([
            { $match: { company_ifric_id: current_company_ifric_id, id: { $in: assetIds } } },
            { 
              $sort: { "_id": -1, "meta_data.created_at": -1 }
            },
            { $skip: count - 20 },
            { $limit: 20 }, 
            {
              $project: {
                company_ifric_id: 1,
                asset_serial_number: 1,
                product_name: 1,
                id: 1,
                product_image: 1,
                product_type: "$type",
                asset_category: { $ifNull: ["$asset_category", { $arrayElemAt: [ { $split: ["$type", "/"] }, -1 ] }] },
                company_name: { $literal: manufacturer_company_name } 
              }
            }
          ]);
          }
        } else {
          return [];
        }
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async getAssetAndPurchasedPdtCache(company_ifric_id: string) {
    try {
      const assetCacheData = await this.pdtAssetCacheModel.find({company_ifric_id});
      const purchasedPdtCacheData = await this.purchasedPdtCache.find({company_ifric_id});
      const combined = [...assetCacheData, ...purchasedPdtCacheData];

      const result = combined.reduce((acc, obj) => {
        acc[obj.id] = obj;
        return acc;
      }, {} as Record<string, any>);

      return result;
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async getCompanyTotalModelProduct(company_ifric_id: string) {
    try {
      const pdtModelCount = await this.pdtModel.countDocuments({company_id: company_ifric_id});
      const pdtAssetCacheCount = await this.pdtAssetCacheModel.countDocuments({company_ifric_id});
      const purchasedPdtCacheCount = await this.purchasedPdtCache.countDocuments({company_ifric_id});
      const certifiedProductCount = await this.pdtAssetCacheModel.countDocuments({ company_ifric_id, asset_cert_valid: true });
      return {
        pdt_manager: { models: pdtModelCount, pdt: pdtAssetCacheCount + purchasedPdtCacheCount },
        factory_manager: { internal_pdt: pdtModelCount, external_pdt : pdtAssetCacheCount + purchasedPdtCacheCount, certified_pdt: certifiedProductCount }
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async updateIsScorpioUpdated (company_ifric_id: string, assetIds: string[]) {
    try {
      await this.pdtAssetCacheModel.updateMany({ company_ifric_id, id: { $in: assetIds } }, {isScorpioUpdated: false});
      await this.purchasedPdtCache.updateMany({ company_ifric_id, id: { $in: assetIds } }, {isScorpioUpdated: false});
      return {
        status: 204,
        message: "Asset Cache and purchased cache isScorpioUpdated field updated successfully"
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async updateIsCacheUpdated (company_ifric_id: string, assetIds: string[]) {
    try {
      await this.pdtAssetCacheModel.updateMany({ company_ifric_id, id: { $in: assetIds } }, {isCacheUpdated: false});
      await this.purchasedPdtCache.updateMany({ company_ifric_id, id: { $in: assetIds } }, {isCacheUpdated: false});
      return {
        status: 204,
        message: "Asset Cache and purchased cache isCacheUpdated field updated successfully"
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }
}
