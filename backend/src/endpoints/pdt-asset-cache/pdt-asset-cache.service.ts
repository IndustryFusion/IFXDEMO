import { Injectable, forwardRef, Inject } from '@nestjs/common';
import { CreatePdtAssetCacheDto, UpdatePdtAssetCacheDto } from './dto/pdt-asset-cache.dto';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { PdtAssetCache } from '../schemas/pdt-asset-cache.schema';
import { PdtModelService } from '../pdt-model/pdt-model.service';
import { LogService } from '../log/log.service';
import { HttpException, HttpStatus } from '@nestjs/common';
import { CertificateService } from '../certificate/certificate.service';
import { Request } from 'express';
import { Certificate } from '../schemas/certificate.schema';
import * as moment from 'moment';
import axios from 'axios';
import { AuthService } from '../auth/auth.service';
import { PurchasedPdtCache } from '../schemas/purchased-pdt-cache.schema';

@Injectable()
export class PdtAssetCacheService {
  constructor(
    @InjectModel(PdtAssetCache.name)
    private readonly pdtAssetCacheModel: Model<PdtAssetCache>,
    @Inject(forwardRef(() => CertificateService)) 
    private readonly certificateService: CertificateService,
    private readonly pdtModelService: PdtModelService,
    private readonly logService: LogService,
    @InjectModel(Certificate.name)
    private certificateModel: Model<Certificate>,
    private readonly authService: AuthService,
    @InjectModel(PurchasedPdtCache.name)
    private purchasedPdtCache: Model<PurchasedPdtCache>
  ){}
  private readonly registryUrl = process.env.IFRIC_REGISTRY_BACKEND_URL;

  async create(data: CreatePdtAssetCacheDto, req: Request) {
    try { 
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const schemaKeys = Object.keys(this.pdtAssetCacheModel.schema.obj);
      // Filter data to match schema keys
      const filteredData = Object.keys(data)
      .filter(key => schemaKeys.includes(key.split('/').pop().replace('#', ':')))
      .reduce((obj, key) => {
        const actualKey = key.split('/').pop().replace('#', ':');
        obj[actualKey] = typeof data[key] === 'object' && 'value' in data[key] ?  data[key].value : data[key]
        return obj;
      }, {} as Partial<CreatePdtAssetCacheDto>);

      // verfiy asset
      const assetCertificate = await this.certificateModel.find({asset_ifric_id: data.id});
      if(assetCertificate.length) {
        const response = await this.certificateService.verifyAssetCertificate(data.id);
        filteredData.asset_cert_valid = response.data.valid;
      } else {
        filteredData.asset_cert_valid = false;
      }

      const now = new Date();
      filteredData.meta_data = {
        created_at: now,
        created_by: "",
        updated_at: now,
        updated_by: ""
      }
      
      const companyCategoryResponse = await axios.get(`${this.registryUrl}/auth/get-company-category/${data.company_ifric_id}`,{headers: registryHeaders});
      const companyData = await this.authService.getCompanyDetails(data.company_ifric_id, req);

      if(companyCategoryResponse.data !== "manufacturer") {
        filteredData.isRetroFit = true;
      }
      
      // Save to MongoDB
      const asset = new this.pdtAssetCacheModel(filteredData);
      return await asset.save();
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

  async archivedCompanyAssets(company_ifric_id: string) {
    try {
      return await this.pdtAssetCacheModel.aggregate([
        { 
          $match: { 
            company_ifric_id, 
            archived: true
          }
        },
        { 
          $sort: { "meta_data.archived_at": -1 } 
        },
        {
          $addFields: {
            "meta_data.archived_at": { 
              $dateToString: { format: "%Y-%m-%d", date: "$meta_data.archived_at" }
            }
          }
        }
      ]);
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

  async getUniqueTypeProducts(count: number) {
    try {
      return await this.pdtAssetCacheModel.aggregate([
        { $match: { isPDT: true } },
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
          $sort: { type: 1 } 
        },
        { $skip: count - 20 },
        { $limit: 20 },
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
          }
        }
      ]);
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

  async unArchivedCompanyAssets(company_ifric_id: string) {
    try {
      const assetData = await this.pdtAssetCacheModel.aggregate([
        { 
          $match: { 
            company_ifric_id, 
            archived: false
          }
        },
        { 
          $sort: { "meta_data.updated_at": -1 }
        },
        {
          $addFields: {
            "meta_data.created_at": {
              $cond: [
                { $eq: [ { $type: "$meta_data.created_at" }, "date" ] },
                { $dateToString: { format: "%Y-%m-%d", date: "$meta_data.created_at" } },
                { $dateToString: { format: "%Y-%m-%d", date: { $toDate: "$meta_data.created_at" }} }
              ]
            },
            "meta_data.updated_at": {
              $cond: [
                { $eq: [ { $type: "$meta_data.updated_at" }, "date" ] },
                { $dateToString: { format: "%Y-%m-%d", date: "$meta_data.updated_at" } },
                { $dateToString: { format: "%Y-%m-%d", date: { $toDate: "$meta_data.updated_at" }} }
              ]
            }
          }
        }
      ]);

      const purchasedPdtData = await this.purchasedPdtCache.aggregate([
        { 
          $match: { 
            company_ifric_id, 
            archived: false
          }
        },
        { 
          $sort: { "meta_data.updated_at": -1 }
        },
        {
          $addFields: {
            "meta_data.created_at": {
              $cond: [
                { $eq: [ { $type: "$meta_data.created_at" }, "date" ] },
                { $dateToString: { format: "%Y-%m-%d", date: "$meta_data.created_at" } },
                { $dateToString: { format: "%Y-%m-%d", date: { $toDate: "$meta_data.created_at" }} }
              ]
            },
            "meta_data.updated_at": {
              $cond: [
                { $eq: [ { $type: "$meta_data.updated_at" }, "date" ] },
                { $dateToString: { format: "%Y-%m-%d", date: "$meta_data.updated_at" } },
                { $dateToString: { format: "%Y-%m-%d", date: { $toDate: "$meta_data.updated_at" }} }
              ]
            }
          }
        }
      ])

      return [ ...assetData, ...purchasedPdtData ];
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

  async getModelSpecificAssets(company_ifric_id: string, product_name: string) {
    try {
      const retroTrueAssets = await this.pdtAssetCacheModel.find({company_ifric_id, product_name, isRetroFit: true});
      const retroFalseAssets = await this.pdtAssetCacheModel.find({company_ifric_id, product_name, isRetroFit: false});
      return {
        retroFitTrue: retroTrueAssets,
        retroFitFalse: retroFalseAssets
      }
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

  async updatePrintForAssets(company_ifric_id: string, filter_type: string, filter_value: string[]) {
    try {
      const filterQuery: any = { company_ifric_id };
      if (filter_type && filter_value) {
        filterQuery[filter_type] = { $in: filter_value };
      }

      return await this.pdtAssetCacheModel.updateMany(filterQuery, { printed: true, "meta_data.updated_at": new Date(), "meta_data.updated_by": "" });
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

  findAll() {
    return `This action returns all assetCache`;
  }

  async getAssetsAndOwnerDetails(company_ifric_id: string, req: Request) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const assetCacheData = await this.pdtAssetCacheModel.find({company_ifric_id}).lean();
      const result = [];

      const batchSize = 50; 
      const batchPromises = [];
      for (let i = 0; i < assetCacheData.length; i += batchSize) {
        const batch = assetCacheData.slice(i, i + batchSize);
        batchPromises.push(
          (async () => {
            try {
              await Promise.allSettled(
                batch.map(async (asset) => {
                  try {
                    const companyTwinResponse = await axios.get(`${this.registryUrl}/auth/get-company-twin-by-asset/${asset.id}`, {headers: registryHeaders});
                    if(companyTwinResponse.data.length) {
                      const ownerCompanyResponse =  await axios.get(`${this.registryUrl}/auth/get-company-details-id/${companyTwinResponse.data[0].owner_company_id}`, {headers: registryHeaders});
                      if(ownerCompanyResponse.data.length) {
                        result.push({
                          ...asset,
                          company_ifric_id: ownerCompanyResponse.data[0].company_ifric_id,
                          company_name: ownerCompanyResponse.data[0].company_name,
                          company_address: ownerCompanyResponse.data[0].address_1,
                          company_city: ownerCompanyResponse.data[0].city,
                          company_country: ownerCompanyResponse.data[0].country
                        });
                      }
                    } else {
                      return [];
                    }
                  } catch(err) {
                    return [];
                  }
                }) 
              )
            } catch(err) {
              return [];
            }
          })()
        )
      }

      // Wait for all batch operations to complete
      await Promise.allSettled(batchPromises);
      return result;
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

  async findOne(asset_ifric_id: string, req: Request) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json',
        'Authorization': req.headers['authorization']
      };
      const response = await this.pdtAssetCacheModel.find({id: asset_ifric_id, archived: false});
      if(response.length) {
        const companyData = await axios.get(`${this.registryUrl}/auth/get-company-details/${response[0].company_ifric_id}`,{headers: registryHeaders});
        if(!(companyData.data.length)) {
          throw new HttpException("No company found with the provided ID", HttpStatus.NOT_FOUND);
        }
      
        return { ...response[0].toObject(), company_name: companyData.data[0].company_name}
      }
      return response;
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

  async update(id: string, data: UpdatePdtAssetCacheDto) {
    try {
      const schemaKeys = Object.keys(this.pdtAssetCacheModel.schema.obj);
      
      // Filter data to match schema keys
      const updatedData = Object.keys(data)
      .filter(key => schemaKeys.includes(key.split('/').pop().replace('#', ':')))
      .reduce((obj, key) => {
        const actualKey = key.split('/').pop().replace('#', ':');
        obj[actualKey] = typeof data[key] === 'object' && 'value' in data[key] ?  data[key].value : data[key];
        // set to NULL if string is empty
        obj[actualKey] = typeof obj[actualKey] === 'string' && !obj[actualKey].length ? 'NULL' : obj[actualKey];
        return obj;
      }, {} as Partial<CreatePdtAssetCacheDto>);

      return await this.pdtAssetCacheModel.findOneAndUpdate({id}, { ...updatedData, isPDT: true, "meta_data.updated_at": new Date(), "meta_data.updated_by": "" } , {new: true});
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

  async updateCachedAssetCertficate(id: string, value: boolean) {
    try {
      return await this.pdtAssetCacheModel.findOneAndUpdate({id}, {asset_cert_valid: value, "meta_data.updated_at": new Date(), "meta_data.updated_by": "" }, {new: true});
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

  async updateBatchCachedAssetCertficate(assetIds: string[], value: boolean) {
    try {
      return await this.pdtAssetCacheModel.updateMany({ id: { $in: assetIds } }, {asset_cert_valid: value}, {new: true});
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

  async archive(asset_ifric_id: string, company_ifric_id: string, user_email: string) {
    const startTime = new Date();
    try {
      const assetData = await this.pdtAssetCacheModel.find({id: asset_ifric_id});
      const updatedData = await this.pdtAssetCacheModel.findOneAndUpdate(
        { id: asset_ifric_id },
        { archived: true, "meta_data.archived_at": new Date(), "meta_data.updated_by": "" },
        { new: true, upsert: true } 
      );

      await this.logService.create({
        company_ifric_id: company_ifric_id,
        user_email,
        import_mode: "Single",
        crud_mode: "delete",
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 1,
        total_assets_failed: 0,
        log_details: [`Product ${assetData[0].asset_serial_number} Deleted Successfully.`]
      });

      // update asset count in model object
      return await this.pdtModelService.updatePdtAssetCount(updatedData.product_name, 1, "subtract");

    } catch(err) {
      await this.logService.create({
        company_ifric_id,
        user_email,
        import_mode: "Single",
        crud_mode: "delete",
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 0,
        total_assets_failed: 1,
        log_details: err instanceof HttpException ? [`Error for Delete Product ${asset_ifric_id} - ${err.getResponse()}`] : [`Error for Delete Product ${asset_ifric_id} - ${err.response?.data?.title || err.response?.data?.message || err.message}`]
      });
      
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async archiveSelectedAssets(assetIds: string[], company_ifric_id: string, user_email: string) {
    const startTime = new Date(), logDetails = [];
    let successCount = 0, failureCount = 0;
    try {
      for(let i = 0; i < assetIds.length; i++) {
        try {
          const assetData = await this.pdtAssetCacheModel.find({id: assetIds[i]});
          if(assetData.length) {
            await this.pdtModelService.updatePdtAssetCount(assetData[0].product_name, 1, "subtract");
            successCount++;
          }
        } catch(err) {
          failureCount++;
          logDetails.push(err instanceof HttpException ? `Error for Delete Product ${assetIds[i]} - ${err.getResponse()}` : `Error for Delete Product ${assetIds[i]} - ${err.response?.data?.title || err.response?.data?.message || err.message}`)
          continue;
        }
      }

      await this.logService.create({
        company_ifric_id: company_ifric_id,
        user_email: user_email,
        import_mode: "Single",
        crud_mode: "delete",
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: successCount,
        total_assets_failed: failureCount,
        log_details: failureCount > 0 ? [`${successCount} Products Deleted Successfully. ${failureCount} Products Deletion Failed.`, ...logDetails] : [`${successCount} Products Deleted Successfully.`]
      });

      return await this.pdtAssetCacheModel.updateMany({ id: { $in: assetIds } }, { archived: true, "meta_data.archived_at": new Date(), "meta_data.updated_by": "" }, {new: true});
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

  async unarchiveSelectedAssets(assetIds: string[]) {
    try {
      for(let i = 0; i < assetIds.length; i++) {
        const assetData = await this.pdtAssetCacheModel.find({id: assetIds[i]});
        if(assetData.length) {
          await this.pdtModelService.updatePdtAssetCount(assetData[0].product_name, 1, "add");
        }
      }
      return await this.pdtAssetCacheModel.updateMany({ id: { $in: assetIds } }, { archived: false, "meta_data.updated_at": new Date(), "meta_data.updated_by": "" }, {new: true});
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

  async unArchive(asset_ifric_id: string) {
    try {
      const assetData = await this.pdtAssetCacheModel.find({id: asset_ifric_id});
      await this.pdtAssetCacheModel.updateOne({ id: asset_ifric_id }, {archived: false, "meta_data.updated_at": new Date(), "meta_data.updated_by": "" }, {new: true});

      // update asset_count in model object
      const modelObjectData = await this.pdtModelService.fetchModelByProductName(assetData[0].company_ifric_id, assetData[0].product_name);
      if(modelObjectData.length) {
        await this.pdtModelService.updatePdtAssetCount(assetData[0].product_name, 1, 'add');
      }

      return { status: 204, message: "asset unarchived successfully"};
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

  async remove(id: string) {
    try {
      return await this.pdtAssetCacheModel.deleteOne({id});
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

  async removeSelectedAssets(ids: string[]) {
    try {
      return await this.pdtAssetCacheModel.deleteMany({id: {$in: ids }});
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
