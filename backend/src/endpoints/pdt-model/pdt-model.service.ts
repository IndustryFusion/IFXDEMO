import { Injectable } from '@nestjs/common';
import { CreatePdtModelDto, UpdatePdtModelDto } from './dto/pdt-model.dto';
import { HttpException, HttpStatus } from '@nestjs/common';
import { MongodbTemplatesService } from '../mongodb-templates/mongodb-templates.service';
import axios from 'axios';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PDTModel } from '../schemas/pdt-model.schema';
import { Request } from 'express';
import { LogService } from '../log/log.service';
import { FileService } from '../file/file.service';
import { AuthService } from '../auth/auth.service';
import { CreatePdtAssetCacheDto } from '../pdt-asset-cache/dto/pdt-asset-cache.dto';
import { PdtAssetCache } from '../schemas/pdt-asset-cache.schema';
import * as moment from 'moment';
import { Observable } from 'rxjs';
import { MessageEvent } from '@nestjs/common';

@Injectable()
export class PdtModelService {

  constructor(
    private readonly mongodbTemplatesService: MongodbTemplatesService,
    @InjectModel(PDTModel.name)
    private pdtModel: Model<PDTModel>,
    @InjectModel(PdtAssetCache.name)
    private pdtAssetCacheModel: Model<PdtAssetCache>,
    private readonly logService: LogService,
    private readonly fileService: FileService,
    private readonly authService: AuthService
  ) {}
  private readonly ifricUrl = process.env.IFRIC_PLATFORM_BACKEND_URL;
  private readonly registryUrl = process.env.IFRIC_REGISTRY_BACKEND_URL;
  private readonly scorpioUrl = process.env.SCORPIO_URL;
  private readonly ifricPlatformScorpioUrl = process.env.IFRIC_PLATFORM_SCORPIO_URL;

  importModels(company_ifric_id: string, req: Request): Observable<MessageEvent> {
    return new Observable<MessageEvent>((subscriber) => {
      (async () => {
        try {
          let filteredModel = [], filteredProducts = [], total = 0, processed = 0, productPassedCount = 0, modelpassedCount = 0,
          productFailedCount = 0, modelFailedCount = 0, modelPassedLogs = {}, productPassedLogs = {}, modelFailedLogs = {},
          productFailedLogs = {};

          // fetch industrial specific templates
          const mongoTemplateIds = await this.mongodbTemplatesService.getIndustrialTemplates();
          const templateIds = mongoTemplateIds.map((template) => template.id);

          // fetch pdt industrial specific pdt models
          const pdtModels = await this.pdtModel.find({company_id: company_ifric_id, type: { $in: templateIds }});

          // fetch pdt industrial specific ifric models
          const ifricModels = await this.getIfricIndustrialModels(company_ifric_id, req);

          if(ifricModels.length) {
            const ifricHeaders = {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'Authorization': req.headers['authorization']
            };

            const headers = {
              'Content-Type': 'application/ld+json',
              'Accept': 'application/ld+json'
            };

            // filter non available models for pdt
            const pdtMap = new Map<string, CreatePdtModelDto>(
              pdtModels.map((pdt) => [pdt.product_name, pdt])
            );

            filteredModel = ifricModels.filter((ifricModel: CreatePdtModelDto) => {
              const matched = pdtMap.get(ifricModel.product_name);

              if (!matched) {
                // keep if no matching product_name
                return true;
              }

              // keep only if asset_count is greater
              return ifricModel.asset_count > matched.asset_count;
            });

            // take all model names and count for message
            const modelNames = filteredModel.map((model) => model.product_name);
            subscriber.next({ data: { processed, total, modelCount: filteredModel.length, modelNames } });

            // fetch model specific unarchived products from ifric platform
            if(filteredModel.length) {
              const batchSize = 50; 
              const batchPromises = [];
              for(let i = 0; i < filteredModel.length; i += batchSize) {
                const batch = filteredModel.slice(i, i + batchSize);
                batchPromises.push(
                  (async () => {
                    try {
                      // Fetch asset details using Promise.allSettled
                      await Promise.allSettled(
                        batch.map(async (model) => {
                          // fetch model specific unarchived products from ifric platform
                          try {
                            const modelSpecificAssets = await axios.get(`${this.ifricUrl}/asset-cache/get-unarchived-company-model-assets/${company_ifric_id}/${model.product_name}`, {headers: ifricHeaders});
                            if(modelSpecificAssets.data) {
                              filteredProducts.push(...modelSpecificAssets.data);
                            }
                          } catch (err) {
                            if (err.response?.status === 404) {
                              return null; 
                            } else if (err.response) {
                              throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
                            } else {
                              throw new HttpException(err.message, HttpStatus.NOT_FOUND);
                            }
                          } 

                          // create model from filtered models.
                          try {
                            // check model already present then update only asset_count
                            const checkModelPresent = await this.pdtModel.find({company_id: model.company_id, product_name: model.product_name})
                            if(checkModelPresent.length) {
                              await this.pdtModel.findOneAndUpdate({company_id: model.company_id, product_name: model.product_name}, { asset_count: model.asset_count })
                            } else {
                              await this.pdtModel.create({
                                ...model,
                                relationship: model.relationship ?? {},
                                live_data: model.live_data ?? {},
                                isDPP: true,
                                meta_data: { 
                                  created_at: new Date(),
                                  created_by: "",
                                  updated_at: new Date(),
                                  updated_by: ""
                                },
                              });

                              modelPassedLogs[model.product_name] =  "Model Imported Successfully";
                            }
                            modelpassedCount++;
                          } catch (err) {
                            modelFailedLogs[model.product_name] =  err.response?.message || err.response?.data?.title || err.response?.data?.message || "Model Create Failed";
                            modelFailedCount++;
                          }
                        })
                      );
                    } catch (err) {
                      // In case of any errors, return an empty array for this batch
                      return []; 
                    }
                  })()
                );
              }
              await Promise.all(batchPromises);
            }
            
            // set total for progress
            total = filteredProducts.length;

            if(filteredProducts.length) {
              const batchSize = 50; 
              const batchPromises = [];
              
              for (let i = 0; i < filteredProducts.length; i += batchSize) {
                const batch = filteredProducts.slice(i, i + batchSize);
                batchPromises.push(
                  (async () => {
                    try {
                      // Fetch asset details using Promise.allSettled
                      await Promise.allSettled(
                        batch.map(async (asset: CreatePdtAssetCacheDto) => {
                          const assetId = asset.id;
                          try {
                            const checkAssetPresent = await this.pdtAssetCacheModel.find({id: assetId});
                            if(!checkAssetPresent.length) {
                              // fetch product data from scorpio
                              const response = await axios.get(`${this.ifricPlatformScorpioUrl}/${assetId}`, { headers });
                              if(response.data) {
                                // create product in pdt scorpio
                                const reponsePDT = await axios.post(this.scorpioUrl, response.data, { headers });
                                if (reponsePDT.status == 201) {
                                  // add product in pdt asset cache
                                  const assetCacheData = new this.pdtAssetCacheModel({
                                    ...asset,
                                    isDPP: true,
                                    asset_category: asset.asset_category ?? asset.type.split("/").pop(),
                                    meta_data : {
                                      created_at: new Date()
                                    }
                                  });
                                  await assetCacheData.save();
                                  productPassedCount++;
                                  productPassedLogs[asset.product_name] = { [asset.asset_serial_number]: "Product Imported Successfully" };
                                }
                              }
                            }
                          } catch (err) {
                            productFailedCount++;
                            productFailedLogs[asset.product_name][asset.asset_serial_number] =  err.response?.message || err.response?.data?.title || err.response?.data?.message || "Product Import Failed";
                            if (err.response?.status === 404) {
                              return null; 
                            } else if (err.response) {
                              throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
                            } else {
                              throw new HttpException(err.message, HttpStatus.NOT_FOUND);
                            }
                          } finally {
                            processed++;
                            const percent = Math.round((processed / total) * 100);
                            subscriber.next({ data: { processed, total, percent } });
                          }
                        })
                      );
                    } catch (err) {
                      // In case of any errors, return an empty array for this batch
                      return []; 
                    }
                  })()
                );
              }

              await Promise.all(batchPromises);
            }
          }
          
          if(total === processed) {
            subscriber.next({ data: { message: 'Import completed', total, processed, modelpassedCount, modelFailedCount, 
              modelPassedLogs, modelFailedLogs, productPassedCount, productFailedCount, productPassedLogs, productFailedLogs } });
            subscriber.complete();
          } 
        } catch(err) {
          subscriber.error(err);
          if (err instanceof HttpException) {
            throw err;
          } else if(err.response) {
            throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
          } else {
            throw new HttpException(err.message, HttpStatus.NOT_FOUND);
          }
        }
      })();
    });
  }

  async importModelCount(company_ifric_id: string, req: Request) {
    try {
      let filteredModel = [], productCount = 0;
      // fetch industrial specific templates
      const mongoTemplateIds = await this.mongodbTemplatesService.getIndustrialTemplates();
      const templateIds = mongoTemplateIds.map((template) => template.id);

      // fetch pdt industrial specific pdt models
      const pdtModels = await this.pdtModel.find({company_id: company_ifric_id, type: { $in: templateIds }});

      // fetch pdt industrial specific ifric models
      const ifricModels = await this.getIfricIndustrialModels(company_ifric_id, req);

      if(ifricModels.length) {
        // filter non available models for pdt
        const pdtMap = new Map<string, CreatePdtModelDto>(
          pdtModels.map((pdt) => [pdt.product_name, pdt])
        );

        filteredModel = ifricModels.filter((ifricModel: CreatePdtModelDto) => {
          const matched = pdtMap.get(ifricModel.product_name);

          if (!matched) {
            // keep if no matching product_name
            return true;
          }

          // keep only if asset_count is greater
          return ifricModel.asset_count > matched.asset_count;
        });
        
        // fetch product count to be imported
        if(filteredModel.length) {
          for(let value of filteredModel) {
            const matched = pdtMap.get(value.product_name);
            // if model already present in pdt then take the newly added count
            if(matched) {
              productCount += (value.asset_count - matched.asset_count);
            } else {
              productCount += value.asset_count
            }
          }
        }
      }
      
      return {
        status: 200,
        modelData: filteredModel,
        productCount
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

  async getIfricIndustrialModels(company_ifric_id: string, req: Request) {
    try {
      const ifricHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const response = await axios.get(`${this.ifricUrl}/model-object/get-all-industrial-models/${company_ifric_id}`, {headers: ifricHeaders});
      return response.data;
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

  async create(data: CreatePdtModelDto, req: Request) {
    const startTime = new Date();
    try {
      const checkModelObject = await this.pdtModel.find({product_name: data.product_name});
      if(checkModelObject.length > 0){
        throw new HttpException("model for this product name already exists", HttpStatus.CONFLICT);
      }

      const templateData = await this.mongodbTemplatesService.getTemplateByType(data.type);

      if (!templateData || templateData.length === 0) {
        throw new HttpException("Template not found", HttpStatus.NOT_FOUND);
      }

      const customModelProperties = await this.mongodbTemplatesService.getModelCreationCustomProperties(data.company_id, btoa(templateData.$id));
      if (customModelProperties.length) {
        const customPropsObj = JSON.parse(customModelProperties[0].properties);
        templateData.properties = {
          ...templateData.properties,
          ...customPropsObj
        };
      }

      const templateProperties = templateData.properties;

      // add translations values and their translations
      const modelObjectProperties = {}, liveDataProperties = {}, relationshipProperties = {};
      for (let propertyKey in templateProperties) {
        if (data.properties[propertyKey]) {
          if(templateProperties[propertyKey].segment === "realtime") {
            liveDataProperties[propertyKey] = data.properties[propertyKey];
          } else if(templateProperties[propertyKey].segment === "component") {
            relationshipProperties[propertyKey] = data.properties[propertyKey];
          } else {
            if(templateProperties[propertyKey].translation) {
              if(data.properties[propertyKey] !== null && typeof data.properties[propertyKey] === 'object' && !Array.isArray(data.properties[propertyKey])) {
                if(propertyKey !== 'product_name') {
                  for (const [key, element] of Object.entries(data.properties[propertyKey] as Record<string, { default: boolean; value: string }>)) {
                    if(element.default === true) {
                      modelObjectProperties[propertyKey] = element.value;
                      break;
                    }
                  }
                }
                modelObjectProperties[`${propertyKey}_translations`] = data.properties[propertyKey];
              } else {
                if(propertyKey !== 'product_name') {
                  modelObjectProperties[propertyKey] = data.properties[propertyKey];
                }
                const translationObj = { 
                  english: { value: data.properties[propertyKey], default: true } 
                }
                modelObjectProperties[`${propertyKey}_translations`] = translationObj;
              }
            } else {
              modelObjectProperties[propertyKey] = data.properties[propertyKey];
            }
          }
        }
      }

      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const companyCategoryResponse = await axios.get(`${this.registryUrl}/auth/get-company-category/${data.company_id}`,{headers: registryHeaders});
      if(companyCategoryResponse.data !== "manufacturer") {
        data.isRetroFit = true;
      }
      
      data.properties = modelObjectProperties;
      data.live_data = liveDataProperties;
      data.relationship = relationshipProperties;
      data.isPDT = true;
      data.meta_data = {
        created_at: new Date(),
        created_by: data.user_email,
        updated_at: new Date(),
        updated_by: data.user_email
      }
      console.log("data",data)
      const createdModelObject = new this.pdtModel(data);
      const response = await createdModelObject.save();
      console.log("response",response)
      if(data.import_mode !== 'File') {
        await this.logService.create({
          company_ifric_id: data.company_id,
          user_email: data.user_email,
          import_mode: data.import_mode,
          crud_mode: data.crud_mode,
          started_at: startTime,
          ended_at: new Date(),
          total_assets_passed: 1,
          total_assets_failed: 0,
          unique_identifier: data.product_name,
          log_details: [`${data.product_name} Model Created Successfully`]
        });
      }
      return {
        success: true,
        status: 201,
        message: "Model Created Successfully",
        modelObject: response
      };
    } catch (error) {
      if(data.import_mode !== 'File') {
        await this.logService.create({
          company_ifric_id: data.company_id,
          user_email: data.user_email,
          import_mode: data.import_mode,
          crud_mode: data.crud_mode,
          started_at: startTime,
          ended_at: new Date(),
          total_assets_passed: 0,
          total_assets_failed: 1,
          unique_identifier: data.product_name,
          log_details: error instanceof HttpException ? [`Error for Model ${data.product_name} Creation - ${error.getResponse()}`] : [`${data.product_name} - ${error.response?.data?.title || error.response?.data?.message || error.message}`]
        });
      }
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async cloneModelObject(clone_product_name: string, new_product_name: string, company_ifric_id: string, user_email: string, req: Request) {
    const startTime = new Date();
    const modelObjectData = await this.pdtModel.find({company_id: company_ifric_id, product_name: clone_product_name});
    try {
      const checkModelObject = await this.pdtModel.find({product_name: new_product_name});
      if(checkModelObject.length > 0){
        throw new HttpException("Product Name already exists", HttpStatus.CONFLICT);
      }
      if(modelObjectData.length) {
        // update the new product name in translation
        if(modelObjectData[0].properties.product_name_translations) {
          for (const lang in modelObjectData[0].properties.product_name_translations) {
            if (modelObjectData[0].properties.product_name_translations[lang].default === true) {
              modelObjectData[0].properties.product_name_translations[lang].value = new_product_name;
            }
          }
        }
        const createdModelObject = new this.pdtModel({
          type: modelObjectData[0].type,
          product_name: new_product_name,
          company_id: modelObjectData[0].company_id,
          properties: modelObjectData[0].properties,
          live_data: modelObjectData[0].live_data ?? {},
          relationship: modelObjectData[0].relationship ?? {},
          isPDT: true,
          meta_data: {
            created_at: new Date()
          }
        });
        const response = await createdModelObject.save();

        await this.logService.create({
          company_ifric_id,
          user_email,
          import_mode: "MO",
          crud_mode: "create",
          started_at: startTime,
          ended_at: new Date(),
          total_assets_passed: 1,
          total_assets_failed: 0,
          unique_identifier: new_product_name,
          log_details: [`${clone_product_name} Model Cloned to ${new_product_name} Successfully`]
        });
        return {
          success: true,
          status: 201,
          message: "Model Cloned Successfully",
          modelObject: response
        };
      }
    } catch(error) {
      await this.logService.create({
        company_ifric_id,
        user_email,
        import_mode: "MO",
        crud_mode: "create",
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 0,
        total_assets_failed: 1,
        unique_identifier: new_product_name,
        log_details: error instanceof HttpException ? [`Error for Clone Model ${new_product_name} - ${error.getResponse()}`] : [`Error for Clone Model ${new_product_name} - ${error.response?.data?.title || error.response?.data?.message || error.message}`]
      });
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async findAll() {
    try {
      return await this.pdtModel.find().exec();
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async findOne(id: string) {
    try {
      return await this.pdtModel.findById(id);
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async fetchModelByProductName(company_ifric_id: string, product_name: string) {
    try {
      return await this.pdtModel.find({company_id: company_ifric_id, product_name});
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async findByCompanyIfricId(companyIfricId: string) {
    try {
      const modelObjects = await this.pdtModel.aggregate([
        { 
          $match: { 
            company_id: companyIfricId,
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
      return modelObjects;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async getAllModels(req: Request, count: number) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };

      const models = await this.pdtModel.aggregate([
        { $match: { isPDT: true } },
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
        { $skip: count - 20 },
        { $limit: 20 },
        {
          $project: {
            _id: 1, 
            model_name: "$product_name",
            product_type: "$type",
            product_category: "$properties.asset_category",
            product_image: { $ifNull: [ "$properties.product_image", null ] },
            company_ifric_id: "$company_id"
          }
        }
      ]);

      const companyNames = {};
      for (const p of models) {
        if(!companyNames[p.company_ifric_id]) {
          const companyResponse = await axios.get(
            `${this.registryUrl}/auth/get-company-details/${p.company_ifric_id}`,
            { headers: registryHeaders }
          );
          companyNames[p.company_ifric_id] = companyResponse.data[0]?.company_name;
          p.company_name = companyResponse.data[0]?.company_name;
        } else {
          p.company_name = companyNames[p.company_ifric_id];
        }
      }

      return models;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async filterModelBySearchKey(searchKey: string, req: Request) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };

      const models = await this.pdtModel.aggregate([
        { $match: { 
            isPDT: true,
            $or: [
              { product_name: { $regex: searchKey, $options: "i" } },
              { "properties.asset_category": { $regex: searchKey, $options: "i" } }
            ]
          } },
        { 
          $sort: { "_id": -1, "meta_data.created_at": -1 }
        },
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
          $project: {
            _id: 1, 
            model_name: "$product_name",
            product_type: "$type",
            product_category: "$properties.asset_category",
            product_image: { $ifNull: [ "$properties.product_image", null ] },
            company_ifric_id: "$company_id"
          }
        }
      ]);

      const companyNames = {};
      for (const p of models) {
        if(!companyNames[p.company_ifric_id]) {
          const companyResponse = await axios.get(
            `${this.registryUrl}/auth/get-company-details/${p.company_ifric_id}`,
            { headers: registryHeaders }
          );
          companyNames[p.company_ifric_id] = companyResponse.data[0]?.company_name;
          p.company_name = companyResponse.data[0]?.company_name;
        } else {
          p.company_name = companyNames[p.company_ifric_id];
        }
      }

      return models;
    } catch(error) {
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async findAllAssetSeriesByCompanyIfricId(companyIfricId: string, req: Request) {
    try {
      const modelObjects = await this.pdtModel.aggregate([
        { 
          $match: { 
            company_id: companyIfricId,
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
      if (modelObjects.length === 0) {
        throw new HttpException(`No ModelObjects found for company IFRIC ID ${companyIfricId}`, HttpStatus.NOT_FOUND);
      }
      const result = modelObjects.map((modelObject) => {
        let obj = {
          modelObject,
          product_name: modelObject.product_name,
          asset_manufacturer_name: modelObject.properties.asset_manufacturer_name,
          product_image: modelObject.properties.product_image ? modelObject.properties.product_image : null,
          total_assets: modelObject.asset_count ? modelObject.asset_count : 0,
          total_digital_twin: 0
        }
        return obj;
      });
      return result;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async findUniqueTypes(company_ifric_id: string) {
    try {
      return await this.pdtModel.distinct('type', { company_id: company_ifric_id });
    } catch(err) {
      if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async archivedCompanyModels(companyIfricId: string) {
    try {
      const modelObjects = await this.pdtModel.aggregate([
        { 
          $match: { 
            company_id: companyIfricId,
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
      return modelObjects;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async updateModelByProductName( product_name: string, updateData: UpdatePdtModelDto, req: Request ) {
    const startTime = new Date();
    try {
      const templateData = await this.mongodbTemplatesService.getTemplateByType(updateData.type);

      if (!templateData || templateData.length === 0) {
        throw new HttpException("Template not found", HttpStatus.NOT_FOUND);
      }
      
      const customProperties = await this.mongodbTemplatesService.getModelCreationCustomProperties(updateData.company_id, btoa(templateData.$id));
      if (customProperties.length) {
        const customPropsObj = JSON.parse(customProperties[0].properties);
        console.log("customPropsObj ",customPropsObj)
        templateData.properties = {
          ...templateData.properties,
          ...customPropsObj
        };
      }

      const templateProperties = templateData.properties;

      // check whether product name is updated and if updated check it already exist
      if(updateData.properties.product_name) {
        let updatedProductName = "";
        if(typeof updateData.properties.product_name === 'object' && !Array.isArray(updateData.properties.product_name)) {
          for (const [key, element] of Object.entries(updateData.properties.product_name as Record<string, { default: boolean; value: string }>)) {
            if(element.default === true) {
              updatedProductName = element.value;
              break;
            }
          }
        } else {
          updatedProductName = updateData.properties.product_name;
        }

        const checkModelObject = await this.pdtModel.find({product_name: updatedProductName});
        if(checkModelObject.length > 0 && product_name !== updatedProductName) {
          throw new HttpException("model object for this product name already exists", HttpStatus.CONFLICT);
        }
      }
      
      const modelObjectProperties = {}, liveDataProperties = {}, relationshipProperties = {};
      Object.keys(updateData.properties).forEach(propertyKey => {
        if(templateProperties[propertyKey] && templateProperties[propertyKey].segment === "realtime") {
          liveDataProperties[propertyKey] = updateData.properties[propertyKey];
        } else if(templateProperties[propertyKey] && templateProperties[propertyKey].segment === "component") {
          relationshipProperties[propertyKey] = updateData.properties[propertyKey];
        } else {
            if(templateProperties[propertyKey] && templateProperties[propertyKey].translation) {
              if(updateData.properties[propertyKey] !== null && typeof updateData.properties[propertyKey] === 'object' && !Array.isArray(updateData.properties[propertyKey])) {
                if(propertyKey !== 'product_name') {
                  for (const [key, element] of Object.entries(updateData.properties[propertyKey] as Record<string, { default: boolean; value: string }>)) {
                    if(element.default === true) {
                      modelObjectProperties[propertyKey] = element.value;
                      break;
                    }
                  }
                }
                modelObjectProperties[`${propertyKey}_translations`] = updateData.properties[propertyKey];
              } else {
                if(propertyKey !== 'product_name') {
                  modelObjectProperties[propertyKey] = updateData.properties[propertyKey];
                }
                const translationObj = { 
                  english: { value: updateData.properties[propertyKey], default: true } 
                }
                modelObjectProperties[`${propertyKey}_translations`] = translationObj;
              }
            } else {
              modelObjectProperties[propertyKey] = updateData.properties[propertyKey];
            }
          }
      })
      
      updateData.properties = modelObjectProperties;
      updateData.live_data = liveDataProperties;
      updateData.relationship = relationshipProperties;
      updateData.isPDT = true;
      const updatedModelObject = await this.pdtModel.findOneAndUpdate(
        { product_name },
        { $set: { ...updateData, "meta_data.updated_at": new Date(), "meta_data.updated_by": updateData.user_email} },
        { new: true },
      );

      if (!updatedModelObject) {
        throw new HttpException(
          `ModelObject with product_name ${product_name} not found`,
          HttpStatus.NOT_FOUND);
      }

      // check if the product name has changed and if changed update product_name field.
      if(updatedModelObject.properties.product_name_translations) {
        type ProductNameValue = { default: boolean; value: string };
        const updatedProductName = Object.values(updatedModelObject.properties.product_name_translations as Record<string, ProductNameValue>).find((item): item is ProductNameValue => item.default);
        if(updatedProductName && updatedProductName.value !== product_name) {
          await this.pdtModel.findByIdAndUpdate(updatedModelObject._id, {product_name: updatedProductName.value}, { new : true });
        }
      }

      await this.logService.create({
        company_ifric_id: updateData.company_id,
        user_email: updateData.user_email,
        import_mode: updateData.import_mode,
        crud_mode: updateData.crud_mode,
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 1,
        total_assets_failed: 0,
        unique_identifier: product_name,
        log_details: [`${product_name} Model Updated Successfully.`]
      });

      return updatedModelObject;
    } catch (error) {
      await this.logService.create({
        company_ifric_id: updateData.company_id,
        user_email: updateData.user_email,
        import_mode: updateData.import_mode,
        crud_mode: updateData.crud_mode,
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 0,
        total_assets_failed: 1,
        unique_identifier: product_name,
        log_details: error instanceof HttpException ? [`Error for Update Model ${product_name} - ${error.getResponse()}`] : [`Error for Update Model ${product_name} - ${error.response?.data?.title || error.response?.data?.message || error.message}`]
      });
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async updatePdtAssetCount(product_name: string, count: number, type: string) {
    try {
      const modelObjectData = await this.pdtModel.find({ product_name });
      if(modelObjectData.length) {
        await this.pdtModel.findOneAndUpdate(
          { product_name },
          { $inc: { pdt_count: count * (type === 'add' ? 1 : -1) },
            $set: { "meta_data.updated_at": new Date(), "meta_data.updated_by": "" } 
          }, 
          { new: true },
        );
      }
      return {
        status: 204,
        message: "model pdt count updated successfuly"
      }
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

  async archive(product_name: string, company_ifric_id: string, user_email: string) {
    const startTime = new Date();
    try {
      await this.pdtModel.updateOne(
        { product_name, company_id: company_ifric_id },
        { archived: true, "meta_data.archived_at": new Date(), "meta_data.updated_by": user_email },
        { new: true } 
      );

      await this.pdtAssetCacheModel.updateMany({ product_name, company_ifric_id }, {archived: true, "meta_data.archived_at": new Date(), "meta_data.updated_by": user_email }, {new: true});

      await this.logService.create({
        company_ifric_id,
        user_email,
        import_mode: "MO",
        crud_mode: "delete",
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 1,
        total_assets_failed: 0,
        unique_identifier: product_name,
        log_details: [`${product_name} Model Deleted Successfully.`]
      });

      return {
        status: 204,
        message: "Model deleted successfuly"
      }
    } catch(err) {
      await this.logService.create({
        company_ifric_id,
        user_email,
        import_mode: "MO",
        crud_mode: "delete",
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 0,
        total_assets_failed: 1,
        unique_identifier: product_name,
        log_details: err instanceof HttpException ? [`Error for Delete Model ${product_name} - ${err.getResponse()}`] : [`Error for Delete Model ${product_name} - ${err.response?.data?.title || err.response?.data?.message || err.message}`]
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

  async unArchive(product_name: string, company_ifric_id: string, user_email: string) {
    try {
      await this.pdtAssetCacheModel.updateMany({ product_name, company_ifric_id }, {archived: false, "meta_data.updated_at": new Date(), "meta_data.updated_by": user_email}, {new: true});
      return await this.pdtModel.updateOne(
        { product_name, company_id: company_ifric_id },
        { archived: false },
        { new: true } 
      );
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
  
  async archiveSelectedModels(modelNames: string[], company_ifric_id: string, user_email: string) {
    try {
      const startTime = new Date();
      await this.pdtModel.updateMany({ product_name: { $in: modelNames }, company_id: company_ifric_id }, {archived: true, "meta_data.archived_at": new Date(), "meta_data.updated_by": user_email}, {new: true});
      await this.pdtAssetCacheModel.updateMany({ product_name: { $in: modelNames }, company_ifric_id }, {archived: true, "meta_data.archived_at": new Date(), "meta_data.updated_by": user_email}, {new: true});

      await this.logService.create({
        company_ifric_id: company_ifric_id,
        user_email: user_email,
        import_mode: "Single",
        crud_mode: "delete",
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: modelNames.length,
        total_assets_failed: 0,
        unique_identifier: "bulk models",
        log_details: [`${modelNames.length} Models Deleted Successfully.`]
      });
      return { status: 204, message: "Selected Models deleted successfully"};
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

  async unarchiveSelectedModels(modelNames: string[], company_ifric_id: string, user_email: string) {
    try {
      await this.pdtModel.updateMany({ product_name: { $in: modelNames }, company_id: company_ifric_id }, {archived: false, "meta_data.updated_at": new Date(), "meta_data.updated_by": user_email}, {new: true});
      await this.pdtAssetCacheModel.updateMany({ product_name: { $in: modelNames }, company_ifric_id }, {archived: false, "meta_data.updated_at": new Date(), "meta_data.updated_by": user_email}, {new: true});
      return { status: 204, message: "Selected Models unarchived successfully"};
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

  async setAutoCertModel(company_ifric_id: string, product_name: string, user_email: string) {
    try {
      return await this.pdtModel.updateOne({ company_id: company_ifric_id, product_name }, {auto_cert: true, "meta_data.updated_at": new Date(), "meta_data.updated_by": user_email}, {new: true});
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

  async unSetAutoCertModel(company_ifric_id: string, product_name: string, user_email: string) {
    try {
      return await this.pdtModel.updateOne({ company_id: company_ifric_id, product_name }, {auto_cert: false, "meta_data.updated_at": new Date(), "meta_data.updated_by": user_email}, {new: true});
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

  async deleteModel(product_name: string, company_ifric_id: string, user_email: string, import_mode: string, crud_mode: string) {
    const startTime = new Date();
    const modelObjectData = await this.pdtModel.find({company_id: company_ifric_id, product_name});
    try {
      const response = await this.pdtModel.deleteOne({company_id: company_ifric_id, product_name });
      if(modelObjectData.length && response.deletedCount)
      await this.logService.create({
        company_ifric_id,
        user_email,
        import_mode,
        crud_mode,
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 1,
        total_assets_failed: 0,
        unique_identifier: product_name,
        log_details: [`${product_name} Model Deleted Permanently.`]
      });
      return response;
    } catch(error) {
      await this.logService.create({
        company_ifric_id,
        user_email,
        import_mode,
        crud_mode,
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 0,
        total_assets_failed: 1,
        unique_identifier: product_name,
        log_details: error instanceof HttpException ? [`Error for Delete Model ${modelObjectData[0].product_name} - ${error.getResponse()}`] : [`${modelObjectData[0].product_name} - ${error.response?.data?.title || error.response?.data?.message || error.message}`]
      });
      if (error instanceof HttpException) {
        throw error;
      } else if(error.response) {
        throw new HttpException(error.response.data.message, error.response.status);
      } else {
        throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async deleteModels(data: Record<string, any>[], company_ifric_id: string, user_email: string, import_mode: string, crud_mode: string) {
    const startTime = new Date();
    let logDetails: string[] = [], successCount = 0, failureCount = 0;
    try {
      for(let i = 0; i < data.length; i++) {
        const modelObjectData = await this.pdtModel.findById(data[i]._id);
        if(modelObjectData) {
          try {
            await this.pdtModel.deleteOne({_id: data[i]._id});
            successCount++;
          } catch(err) {
            if (err instanceof HttpException) {
              const response = err.getResponse();
              logDetails.push(`Error for Delete Model ${modelObjectData.product_name} - ${response}`);
            } else if(err.response) {
              logDetails.push(`Error for Delete Model ${modelObjectData.product_name} - ${err.response.data.title || err.response.data.message}`);
            } else {
              logDetails.push(`Error for Delete Model ${modelObjectData.product_name} - ${err.message || err.response.data.message}`);
            }
            failureCount++;
          }
        }
      }
      await this.logService.create({
        company_ifric_id,
        user_email,
        import_mode,
        crud_mode,
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: successCount,
        total_assets_failed: failureCount,
        unique_identifier: "bulk models",
        log_details: failureCount > 0 ? [`${successCount} Models Deleted Permanently. ${failureCount} Models Permanent Deletion Failed.`, ...logDetails] : [`${successCount} Models Deleted Permanently.`]
      });
      return {
        acknowledged: true
      }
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
