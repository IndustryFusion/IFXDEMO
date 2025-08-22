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

@Injectable()
export class PdtModelService {

  constructor(
    private readonly mongodbTemplatesService: MongodbTemplatesService,
    @InjectModel(PDTModel.name)
    private pdtModel: Model<PDTModel>,
    @InjectModel(PdtAssetCache.name)
    private pdtAssetCache: Model<PdtAssetCache>,
    private readonly logService: LogService,
    private readonly fileService: FileService,
    private readonly authService: AuthService
  ) {}
  private readonly ifricUrl = process.env.IFRIC_PLATFORM_BACKEND_URL;
  private readonly registryUrl = process.env.IFRIC_REGISTRY_BACKEND_URL;
  private readonly scorpioUrl = process.env.SCORPIO_URL;
  private readonly ifricPlatformScorpioUrl = process.env.IFRIC_PLATFORM_SCORPIO_URL;

  async importModels(company_ifric_id: string, req: Request) {
    try {
      let templateTypes = [], filteredModel = [];
      const mongoTemplateIds = await this.mongodbTemplatesService.getTemplates();
     
      if(mongoTemplateIds.length) {
        let templateIds = await Promise.all(
          mongoTemplateIds.map(async (template) => {
            try {
              const templateData = JSON.parse(template.template_data);
              if (templateData.properties?.ifx_ready) {
                return templateData["$id"]
              }
            } catch {
              return [];
            }
            return [];
          })
        );


        templateTypes = [...templateIds.flat()];
        
        const ifricHeaders = {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': req.headers['authorization']
        };

        const headers = {
          'Content-Type': 'application/ld+json',
          'Accept': 'application/ld+json'
        };
        const ifricModelResponse = await axios.get(`${this.ifricUrl}/model-object/company-model-object/${company_ifric_id}`, {headers: ifricHeaders});
        if(ifricModelResponse.data) {
          filteredModel = ifricModelResponse.data.filter((model: CreatePdtModelDto) => templateTypes.includes(model.type));
          
          const bulkOps = filteredModel.map((model: CreatePdtModelDto) => ({
            updateOne: {
              filter: {
                product_name: model.product_name,
                company_id: model.company_id,
              },
              update: {
                $set: {
                  type: model.type,
                  properties: model.properties,
                  asset_count: model.asset_count,
                  archived: model.archived,
                  auto_cert: model.auto_cert,
                  isDPP: true,
                  meta_data : {
                    created_at: moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
                    updated_at: moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
                  }
                },
              },
              upsert: true,
            },
          }));
          
          await this.pdtModel.bulkWrite(bulkOps);

          const companyData = await this.authService.getCompanyDetails(company_ifric_id, req);

          // add assets in pdt asset cache
          for(let model of filteredModel) {
            const modelSpecificAssets = await axios.get(`${this.ifricUrl}/asset-cache/get-unarchived-company-model-assets/${company_ifric_id}/${model.product_name}`, {headers: ifricHeaders});
            if(modelSpecificAssets.data) {
              const batchSize = 50; 
              const batchPromises = [];
              if(modelSpecificAssets.data.length) {
                for (let i = 0; i < modelSpecificAssets.data.length; i += batchSize) {
                  const batch = modelSpecificAssets.data.slice(i, i + batchSize);
                  batchPromises.push(
                    (async () => {
                      try {
                        // Fetch asset details using Promise.allSettled
                        await Promise.allSettled(
                          batch.map(async (asset) => {
                            const assetId = asset.id;
                            try {
                              const response = await axios.get(`${this.ifricPlatformScorpioUrl}/${assetId}`, { headers });
                              if(response.data) {
                                const reponsePDT = await axios.post(this.scorpioUrl, response.data, { headers });
                                if (reponsePDT.status == 201) {
                                  await axios.post(`${this.registryUrl}/auth/create-company-twin`,
                                    {
                                      owner_company_ifric_id: company_ifric_id,
                                      manufacturer_ifric_id: company_ifric_id,
                                      asset_ifric_id: assetId,
                                    },
                                    {headers: ifricHeaders}
                                  );
                                }
                              }
                            } catch (err) {
                              // console.log("err ",err);
                              if (err.response?.status === 404) {
                                return null; 
                              } else if (err.response) {
                                throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
                              } else {
                                throw new HttpException(err.message, HttpStatus.NOT_FOUND);
                              }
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

                const bulkOps = modelSpecificAssets.data.map((asset: CreatePdtAssetCacheDto) => {
                  delete asset._id;
                  return {
                    updateOne: {
                      filter: {
                        company_ifric_id: asset.company_ifric_id,
                        id: asset.id
                      },
                      update: {
                        $set: {
                          ...asset,
                          manufacturerCompany: companyData[0],
                          ownerCompany: "NULL",
                          isDPP: true,
                          meta_data : {
                            created_at: moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
                            updated_at: moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
                          }
                        },
                      },
                      upsert: true,
                    },
                  };
                });
                
                await this.pdtAssetCache.bulkWrite(bulkOps);
              }
            }
          }
        }
      }
      return {
        status: 201,
        message: "models imported successfully"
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

      const customModelProperties = await this.mongodbTemplatesService.getModelCreationCustomProperties(data.company_id, btoa(templateData.id));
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
        created_at: moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
        updated_at: moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
      }
      const createdModelObject = new this.pdtModel(data);
      const response = await createdModelObject.save();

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
          meta_data: {
            created_at: moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
            updated_at: moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]"),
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
      const modelObjects = await this.pdtModel.find({ company_id: companyIfricId }).exec();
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
            _id: 0, 
            model_name: "$product_name",
            product_type: "$type",
            product_category: "$properties.asset_category",
            product_image: "$properties.product_image",
            company_ifric_id: "$company_id"
          }
        }
      ]).skip(count - 20).limit(20);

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
        delete p.company_ifric_id;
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

  async findAllAssetSeriesByCompanyIfricId(companyIfricId: string, req: Request) {
    try {
      const modelObjects = await this.pdtModel.find({ company_id: companyIfricId, archived: false });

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
      const modelObjects = await this.pdtModel.find({ company_id: companyIfricId, archived: true }).exec();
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
      
      const customProperties = await this.mongodbTemplatesService.getModelCreationCustomProperties(updateData.company_id, btoa(templateData.id));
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
        { $set: { ...updateData, "meta_data.updated_at": moment().utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]")} },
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
          { $inc: { pdt_count: count * (type === 'add' ? 1 : -1) } }, // Atomic increment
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
        { archived: true },
        { new: true } 
      );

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

  async unArchive(product_name: string, company_ifric_id: string) {
    try {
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
  
  async archiveSelectedModels(modelObjectIds: string[], company_ifric_id: string, user_email: string) {
    try {
      const startTime = new Date();
      await this.pdtModel.updateMany({ _id: { $in: modelObjectIds }, company_id: company_ifric_id }, {archived: true}, {new: true});
      await this.logService.create({
        company_ifric_id: company_ifric_id,
        user_email: user_email,
        import_mode: "Single",
        crud_mode: "delete",
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: modelObjectIds.length,
        total_assets_failed: 0,
        unique_identifier: "bulk models",
        log_details: [`${modelObjectIds.length} Models Deleted Successfully.`]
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

  async setAutoCertModel(company_ifric_id: string, product_name: string) {
    try {
      return await this.pdtModel.updateOne({ company_id: company_ifric_id, product_name }, {auto_cert: true}, {new: true});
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

  async unSetAutoCertModel(company_ifric_id: string, product_name: string) {
    try {
      return await this.pdtModel.updateOne({ company_id: company_ifric_id, product_name }, {auto_cert: false}, {new: true});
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
