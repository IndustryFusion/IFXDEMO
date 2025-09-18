// 
// Copyright (c) 2024 IB Systems GmbH 
// 
// Licensed under the Apache License, Version 2.0 (the "License"); 
// you may not use this file except in compliance with the License. 
// You may obtain a copy of the License at 
// 
//   http://www.apache.org/licenses/LICENSE-2.0 
// 
// Unless required by applicable law or agreed to in writing, software 
// distributed under the License is distributed on an "AS IS" BASIS, 
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. 
// See the License for the specific language governing permissions and 
// limitations under the License. 
// 

import { Injectable, forwardRef, Inject } from '@nestjs/common';
import axios from 'axios';
import * as moment from 'moment';
import { TemplateDescriptionDto } from '../mongodb-templates/templateDescription.dto';
import { MongodbTemplatesService } from '../mongodb-templates/mongodb-templates.service';
import { Request } from 'express';
import { getCountryCode, countries } from 'countries-list';
import { HttpException, HttpStatus } from '@nestjs/common';
import { PdtAssetCacheService } from '../pdt-asset-cache/pdt-asset-cache.service';
import { LogService } from '../log/log.service';
import { PdtModelService } from '../pdt-model/pdt-model.service';
import { PDTModel } from '../schemas/pdt-model.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PdtAssetCache } from '../schemas/pdt-asset-cache.schema';
import { CertificateService } from '../certificate/certificate.service';
import { Log } from '../schemas/log.schema';

@Injectable()
export class AssetService {
  constructor(
    private readonly mongoTemplatesService: MongodbTemplatesService,
    private readonly pdtAssetCacheService: PdtAssetCacheService,
    private readonly logService: LogService,
    private readonly certificateService: CertificateService,
    @Inject(forwardRef(() => PdtModelService)) 
    private readonly pdtModelService: PdtModelService,
    @InjectModel(PDTModel.name)
    private pdtModel: Model<PDTModel>,
    @InjectModel(PdtAssetCache.name)
    private pdtAssetCacheModel: Model<PdtAssetCache>,
    @InjectModel(Log.name)
    private readonly logModel: Model<Log>
  ) { }
  private readonly scorpioUrl = process.env.SCORPIO_URL;
  private readonly icidUrl = process.env.ICID_SERVICE_BACKEND_URL;
  private readonly assetCode = process.env.ASSETS_DEFAULT_CODE;
  private readonly context = process.env.CONTEXT;
  private readonly registryUrl = process.env.IFRIC_REGISTRY_BACKEND_URL;
  private readonly ifricPlatformScorpioUrl = process.env.IFRIC_PLATFORM_SCORPIO_URL;

  async getOwnerAssets(company_ifric_id: string, req: Request) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      
      const companyData = await axios.get(`${this.registryUrl}/auth/get-company-details/${company_ifric_id}`,{headers: registryHeaders});
      if(!(companyData.data.length)) {
        throw new HttpException("No company found with the provided ID", HttpStatus.NOT_FOUND);
      }
      
      const response = await axios.get(`${this.registryUrl}/auth/get-owner-asset/${companyData.data[0]['_id']}`,{headers: registryHeaders});
      
      const result = [];
      for(let i = 0; i < response.data.length; i++) {
        const assetId = response.data[i].asset_ifric_id;
        try {
          const scorpioResponse = await axios.get(`${this.scorpioUrl}/${assetId}`, {headers});
          result.push(scorpioResponse.data);
        } catch(err) {
            console.log("Error fetching asset", i, err)
            continue;
        } 
        }
        return result;
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async getAssetData(company_ifric_id: string, req: Request) {
    try {
      const headers = {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      };

      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };

      // check whether cache has data and if it does return it
      const assetCache = await this.pdtAssetCacheModel.find({company_ifric_id});
      if(assetCache.length) {
        return assetCache;
      }

      const assetIdsResponse = await axios.get(`${this.registryUrl}/auth/get-company-twin/${company_ifric_id}`, { headers: registryHeaders });
      const assetIds = assetIdsResponse.data;
      if (assetIds.length === 0) {
        return []; // Return early if no assets found
      }
  
      // Create an array of promises for processing all assets
      const batchSize = 50; 
      const batchPromises = [];
  
      for (let i = 0; i < assetIds.length; i += batchSize) {
        const batch = assetIds.slice(i, i + batchSize);
  
        batchPromises.push(
          (async () => {
            try {
              // Fetch asset details using Promise.allSettled
              const assetResponses = await Promise.allSettled(
                batch.map(async (asset) => {
                  const assetId = asset.asset_ifric_id;
                  try {
                    const response = await axios.get(`${this.scorpioUrl}/${assetId}`, { headers });
                    return response.data || null;
                  } catch (err) {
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
              
              // Filter successful asset fetch results
              const validAssets = assetResponses
                .map(res => res.status === "fulfilled" ? res.value : null)
             
              if (validAssets.length === 0) {
                return []; 
              }
  
              // verfiy all assets
              const certificateResponse = await this.certificateService.verifyAllAssetCertificate(batch);
             
              // include asset verified data to asset data
              const finalData = validAssets.reduce((acc, data, index) => {
                if (data !== null) {
                  acc.push({ ...data, asset_cert_valid: certificateResponse[index].certified });
                }
                return acc;
              }, []);
              
              return finalData;
            } catch (err) {
              // In case of any errors, return an empty array for this batch
              return []; 
            }
          })()
        );
      }

      // Wait for all batch operations to complete
      const allResults = await Promise.allSettled(batchPromises);
      
      // Flatten the successful results and return
      return allResults
        .flatMap(res => res.status === "fulfilled" ? res.value : []);

    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async getAssetDataById(id: string, req: Request) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const url = this.scorpioUrl + '/' + id;
      const [response, assetCertValid] = await Promise.all([
        axios.get(url, { headers }),
        this.certificateService.fetchAssetCertificateAndVerify(id, req),
      ]);
      if (response.data) {
        return { ...response.data, asset_cert_valid: assetCertValid.asset_cert_valid };
      } else {
        throw new HttpException('asset not found', HttpStatus.NOT_FOUND);
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async getkeyValuesById(id: string) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const url = this.scorpioUrl + '/' + id + '?options=keyValues';
      const response = await axios.get(url, { headers });
      if (response.data) {
        return response.data;
      } else {
        throw new HttpException('asset not found', HttpStatus.NOT_FOUND);
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async getAssetByType(type: string) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const url = this.scorpioUrl + '?type=' + type;
      const response = await axios.get(url, { headers });
      if (response.data) {
        return response.data;
      } else {
        throw new HttpException('asset not found', HttpStatus.NOT_FOUND);
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async getDashboardData(company_ifric_id: string, req: Request) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };

      const companyAssets = await axios.get(`${this.registryUrl}/auth/get-company-twin/${company_ifric_id}`, {headers : registryHeaders}); 
      const modelObjectData = await this.pdtModel.find({company_id: company_ifric_id});
      let companyTwinCount = 0, productCertifiedCount = 0, companyCertifed = false;
      
      // get company certificate and verify it
      const checkLastCertificate = await axios.get(`${this.registryUrl}/certificate/get-company-certificate/${company_ifric_id}`, {headers: registryHeaders});
      
      if(checkLastCertificate.data.length > 0) {
        const verifyLastCertificate = await axios.post(`${this.registryUrl}/certificate/verify-company-certificate`,{
          certificate_data: checkLastCertificate.data[0].certificate_data,
          company_ifric_id,
        }, {
          headers: registryHeaders
        });
        
        if(verifyLastCertificate.data.valid) {
          companyCertifed = true;
        }
      }

      if (!companyAssets.data.length) {
        return { productCount: 0, productModelCount: modelObjectData.length, productCertifiedCount: 0, companyTwinCount: 0, companyCertifed };
      }

      // get company twin count
      const companytwinAsset = await axios.get(`${this.registryUrl}/auth/get-company-twin-count/${company_ifric_id}`, {headers : registryHeaders});
      if(companytwinAsset.data) {
        companyTwinCount += companytwinAsset.data
      }

      const certifiedCount = await this.pdtAssetCacheModel.find({company_ifric_id, asset_cert_valid: true});

      return {
        productCount: companyAssets.data.length,
        productModelCount: modelObjectData.length,
        productCertifiedCount: certifiedCount.length,
        companyTwinCount,
        companyCertifed
      }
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

  async getAssetByProduct(company_ifric_id: string, product_name: string, req: Request) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };

      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };

      let modelAsset = [], companyTwinCount = 0, type = "";
      // fetch product type
      const modelObjectData = await this.pdtModel.find({product_name});
      if(modelObjectData.length) {
        type = modelObjectData[0].type;
      }
      
      const assetData = await this.pdtAssetCacheModel.find({company_ifric_id, product_name, archived: false});
      
      if(assetData.length) {
        modelAsset.push( ...assetData);
      }

      // check whether the asset present in company twin
      const productSpecificAssetIds = modelAsset.map((data) => data.id);
      const companytwinAsset = await axios.post(`${this.registryUrl}/auth/get-company-twin-count`, productSpecificAssetIds, {headers : registryHeaders});
      if(companytwinAsset.data) {
        companyTwinCount += companytwinAsset.data
      }

      return {
        modelAsset,
        companyTwinCount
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

  async getFilteredData(id: string, req: Request) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const dppAssetIds = await axios.get(`${this.registryUrl}/auth/get-company-assets/${id}`, {headers: registryHeaders});
      console.log("dppAssetIds ",dppAssetIds.data)
      const dppTwinAssetIds = await axios.get(`${this.registryUrl}/auth/get-company-twin/${id}`, {headers: registryHeaders});
      console.log("dppTwinAssetIds ",dppTwinAssetIds.data)
      const filteredIds = dppAssetIds.data.map(assetData => {
        let check = true;
        dppTwinAssetIds.data.forEach(twinData => {
          if (assetData.asset_ifric_id == twinData.asset_ifric_id) {
            check = false;
          }
        })
        if (check) {
          return assetData.asset_ifric_id;
        }
      });

      const result = [];
      for (let i = filteredIds.length - 1; i >= 0; i--) {
        try {
          const response = await axios.get(`${this.ifricPlatformScorpioUrl}/${filteredIds[i]}`, { headers });
          result.push(response.data);
        } catch (err) {
          continue;
        }
      }
      return result;
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async getIFXReadyAssets(company_ifric_id: string, req: Request) {
    try {
      let assetData = [];
      const mongoTemplateIds = await this.mongoTemplatesService.getTemplates();
      if(mongoTemplateIds.length) {
        // Fetch template data and corresponding assets 
        let templateIds = await Promise.all(
          mongoTemplateIds.map(async (template) => {
            try {
              const response = await this.mongoTemplatesService.getTemplateById(template.title);
              if(response.length) {
                const templateData = JSON.parse(response[0].template_data);
                if (templateData.properties?.ifx_ready) {
                  return template.id;
                }
              } else {
                return [];
              }
            } catch {
              return [];
            }
            return [];
          })
        );

        // Flatten the array of arrays into a single template array
        templateIds = [...templateIds.flat()];

        const registryHeaders = {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': req.headers['authorization']
        };
        const companyTwinData = await axios.get(`${this.registryUrl}/auth/get-company-twin/${company_ifric_id}`, { headers: registryHeaders });
        
        // filter assets which are created from ifx_ready templates
        if(companyTwinData.data.length > 0) {
          assetData = await Promise.all(companyTwinData.data.map(async (asset) => {
            try {
              const response = await this.getAssetDataById(asset.asset_ifric_id, req);
              if(templateIds.includes(response.type)) {
                return [response];
              }
            } catch(err) {
              return [];
            }
          }))
        }
      }
      return [...assetData.flat()];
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

  async setAssetData(id: string, data: TemplateDescriptionDto, req: Request) {  
    const startTime = new Date();
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      
      const response = await axios.get(this.context, {
        headers: {
          'Accept': 'application/json',
        },
      });

      const productKey = `${response.data['@context'][1]['@vocab']}product_name`;

      let checkUrl = `${this.scorpioUrl}?type=${data.type}&q=${productKey}==%22${data.properties['product_name']}%22`;
      let assetData = await axios.get(checkUrl, { headers });
      let templateData;

      if (!assetData.data.length || data.assetId) {
        let result;

        if (data.assetId) {
          result = {
            "@context": this.context,
            "id": data.assetId,
            "type": data.type
          };

        } else {
          let assetCodeArr = this.assetCode.split('-');
          try {
            // fetch country to find region code.
            let companyDetails = await axios.get(`${this.registryUrl}/auth/get-company-details/${data.company_ifric_id}`,
              {headers : registryHeaders}
            );
            
            let countryCode = getCountryCode(companyDetails.data[0].country);
            let countryKey = Object.keys(countries).find(key => key == countryCode);
            let regionCode = countries[countryKey].continent;
            let ifricResponse = await axios.post(`${this.icidUrl}/asset`, {
              dataspace_code: assetCodeArr[0],
              region_code: regionCode,
              object_type_code: assetCodeArr[2],
              object_sub_type_code: assetCodeArr[3],
              machine_serial_number: data.properties["asset_serial_number"],
              registration_number: companyDetails.data[0].registration_number
            }, {
              headers: {
                'Content-Type': 'application/json'
              }
            });

            result = {
              "@context": this.context,
              "id": ifricResponse.data.urn_id,
              "type": data.type
            }

          } catch (error) {
            if(error.response) {
              throw new HttpException(error.response.data.message, error.response.status);
            } else {
              throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
            }
          }
        }
        
        if(id.includes("https://industry-fusion.org")) {
          templateData = await this.mongoTemplatesService.getTemplateByType(id);
        } else if(btoa(atob(id)) === id && atob(id).includes("https://industry-fusion.org")) {
          templateData = await this.mongoTemplatesService.getTemplateByType(atob(id));
        } else {
          templateData = await this.mongoTemplatesService.getTemplateByMongoId(atob(id));
        }

        if (!templateData || templateData.length === 0) {
          throw new HttpException("Template not found", HttpStatus.NOT_FOUND);
        }

        type TranslationType = { default: boolean; value: string };
        const productNameData = data.properties["product_name"] || data.properties["product_name_translations"]
        const productName = typeof productNameData === "object"
        ? (Object.values(productNameData) as TranslationType[]).find(t => t.default)?.value
        : productNameData;

        const customAssetProperties = await this.mongoTemplatesService.getAssetCreationCustomProperties(data.company_ifric_id, btoa(templateData.$id), productName);
        const customModelProperties = await this.mongoTemplatesService.getModelCreationCustomProperties(data.company_ifric_id, btoa(templateData.$id));
        if (customAssetProperties.length) {
          const customPropsObj = JSON.parse(customAssetProperties[0].properties);
          templateData.properties = {
            ...templateData.properties,
            ...customPropsObj
          };
        }

        if (customModelProperties.length) {
          const customPropsObj = JSON.parse(customModelProperties[0].properties);
          templateData.properties = {
            ...templateData.properties,
            ...customPropsObj
          };
        }
        const templateProperties = templateData.properties;
        for (let key in templateProperties) {
          if (data.properties[key]) {
            if (templateProperties[key].segment==="component") {
              let obj = {
                type: "Relationship",
                object: "NULL",
                segment: { type: 'Property', value: templateProperties[key].segment },
                model: { type: 'Property', value: templateProperties[key].model },
                class: { type: 'Property', value: templateProperties[key].class },
                owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                relationship: {type: 'Property', value: templateProperties[key].relationship},
                relationship_type: { type: 'Property', value: templateProperties[key].relationship_type }
              }
              result[key] = obj;
            } else {
              result[key] = {
                type: "Property",
                segment: { type: 'Property', value: templateProperties[key].segment },
                model: { type: 'Property', value: templateProperties[key].model },
                owner_ref: { type: 'Property', value: templateProperties[key].owner_ref }
              };

              if(templateProperties[key].segment === "realtime") {
                result[key].bindingPoint = { type: 'Property', value: (data.properties[key].bindingPoint === "null" || data.properties[key].bindingPoint === null) ? "" : data.properties[key].bindingPoint},
                result[key].dataType = { type: 'Property', value: data.properties[key].dataType ?? ""},
                result[key].accuracy = { type: 'Property', value: data.properties[key].accuracy ?? templateProperties[key].accuracy},
                result[key].unit = { type: 'Property', value: data.properties[key].unit ?? ""},
                result[key].functionTopic = { type: 'Property', value: templateProperties[key].functionTopic ?? ""},
                result[key].customConfig = { type: 'Property', value: (data.properties[key].customConfig === undefined || data.properties[key].customConfig === "null" || data.properties[key].customConfig === null) ? "" : data.properties[key].customConfig},
                result[key].value = "NULL";
              } else if (key.includes('template')) {
                result[key].value = templateProperties[key]['default'];
              } else if(templateProperties[key].translation) {
                const translationData = [];
                if(data.properties[`${key}_translations`]) {
                  data.properties[key] = data.properties[`${key}_translations`];
                }
                if(typeof data.properties[key] === 'object' && !Array.isArray(data.properties[key])) {
                  Object.keys(data.properties[key]).forEach(translationKey => {
                    const translationValue = data.properties[key][translationKey];
                    // set the default value
                    if(translationValue.default) {
                      result[key].value = translationValue.value
                    }
                    const obj = {
                      "default": translationValue.default,
                      "language": translationKey,
                      "value": translationValue.value
                    }
                    translationData.push(obj);
                  })
                } else {
                  result[key].value = data.properties[key];
                  const obj = {
                    "default": true,
                    "language": "english",
                    "value": data.properties[key]
                  }
                  translationData.push(obj);
                }
                result[key].translation = {type: 'Property', value: translationData}
              } else if(templateProperties[key].quantity) {
                result[key].value = data.properties[key];
                 if (templateProperties[key].quantity) {
                  result[key].quantity = {
                    type: "Property",
                    value: "%"
                  };
              }
              } else {
                result[key].value = data.properties[key];
              }

              if (templateProperties[key].unit !== undefined) {
                result[key].unit = { type: 'Property', value: templateProperties[key].unit };
              }
            }
          } else {
            if (templateProperties[key].segment==="component") {
              let obj = {
                type: "Relationship",
                object: "NULL",
                segment: { type: 'Property', value: templateProperties[key].segment },
                model: { type: 'Property', value: templateProperties[key].model },
                class: { type: 'Property', value: templateProperties[key].class },
                owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                relationship: {type: 'Property', value: templateProperties[key].relationship},
                relationship_type: { type: 'Property', value: templateProperties[key].relationship_type }
              }
              result[key] = obj; 
            } else {
              let emptyValue;
              if (templateProperties[key].type == 'number') {
                emptyValue = 0;
              } else if (templateProperties[key].type == 'object') {
                emptyValue = 'NULL';
              } else if (templateProperties[key].type == 'array') {
                emptyValue = ['NULL'];
              } else if (templateProperties[key].type == 'real') {
                emptyValue = 0;
              } else {
                emptyValue = 'NULL';
              }
              if (key.includes('template')) {
                result[key] = {
                  type: "Property",
                  value: templateProperties[key]['default'],
                  segment: { type: 'Property', value: templateProperties[key].segment },
                  readOnly: { type: 'Property', value: templateProperties[key].readOnly },
                  model: { type: 'Property', value: templateProperties[key].model },
                  owner_ref: { type: 'Property', value: templateProperties[key].owner_ref }
                };
              } else if (templateProperties[key].segment === "realtime") {
                result[key] = {
                  type: "Property",
                  value: "NULL",
                  segment: { type: 'Property', value: templateProperties[key].segment },
                  model: { type: 'Property', value: templateProperties[key].model },
                  owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                  bindingPoint: { type: 'Property', value: ""},
                  dataType: { type: 'Property', value: "" },
                  accuracy: { type: 'Property', value: templateProperties[key].accuracy },
                  unit: { type: 'Property', value: templateProperties[key].unit ?? ""},
                  functionTopic: { type: 'Property', value: templateProperties[key].functionTopic },
                  customConfig : { type: 'Property', value: (templateProperties[key].customConfig === undefined || templateProperties[key].customConfig === "null" || templateProperties.customConfig === null) ? "" : templateProperties[key].customConfig},
                };
              } else {
                if (templateProperties[key].unit !== undefined) {
                  result[key] = {
                    type: "Property",
                    value: emptyValue,
                    segment: { type: 'Property', value: templateProperties[key].segment },
                    model: { type: 'Property', value: templateProperties[key].model },
                    unit: { type: 'Property', value: templateProperties[key].unit},
                    owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                  };
                }
                else {
                  result[key] = {
                    type: "Property",
                    value: emptyValue,
                    segment: { type: 'Property', value: templateProperties[key].segment },
                    model: { type: 'Property', value: templateProperties[key].model },
                    owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                  };
                }
              }
            }
          }
        }

        try {
          delete result.required;
          result = JSON.stringify(result);
          const scorpioResponse = await axios.post(this.scorpioUrl, result, { headers });
          result = JSON.parse(result);
          if (scorpioResponse.status == 201) {
            let registryResponse = await axios.post(`${this.registryUrl}/auth/create-company-twin`,
              {
                owner_company_ifric_id: data.company_ifric_id,
                manufacturer_ifric_id: data.company_ifric_id,
                asset_ifric_id: result.id,
              },
              {headers: registryHeaders}
            );
            if (!registryResponse.data.success) {
              return registryResponse.data;
            }
            await axios.post(this.ifricPlatformScorpioUrl, result, { headers });

            // update asset count in model object 
            await this.pdtModelService.updatePdtAssetCount(result['product_name'].value, 1, "add");

            // add newly created asset in asset cache
            result.isPDT = true;
            await this.pdtAssetCacheService.create({ ...result, company_ifric_id: data.company_ifric_id }, req);
          }

          if(data.import_mode !== 'File') {
            await this.logService.create({
              company_ifric_id: data.company_ifric_id,
              user_email: data.user_email,
              import_mode: data.import_mode,
              crud_mode: data.crud_mode,
              started_at: startTime,
              ended_at: new Date(),
              total_assets_passed: 1,
              total_assets_failed: 0,
              unique_identifier: data.properties["asset_serial_number"],
              log_details: [`${data.properties["asset_serial_number"]} Product Created Successfully.`]
            });
          }

          return {
            id: result.id,
            status: scorpioResponse.status,
            statusText: scorpioResponse.statusText,
            data: scorpioResponse.data
          };
        } catch(err) {
          // delete unique urn id is created in icid service if scorpio fails
          const id = typeof result === "string" ? JSON.parse(result).id : result.id;
          await axios.delete(`${this.icidUrl}/asset/${id}`);
          if (err instanceof HttpException) {
            throw err;
          } else if(err.response) {
            throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
          } else {
            throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
          }
        }
      } else {
        throw new HttpException("Product Name Already Exists", HttpStatus.CONFLICT);
      }

    } catch (err) {
      if(data.import_mode !== 'File') {
        await this.logService.create({
          company_ifric_id: data.company_ifric_id,
          user_email: data.user_email,
          import_mode: data.import_mode,
          crud_mode: data.crud_mode,
          started_at: startTime,
          ended_at: new Date(),
          total_assets_passed: 0,
          total_assets_failed: 1,
          unique_identifier: data.properties["asset_serial_number"],
          log_details: err instanceof HttpException ? [`Error for Product ${data.properties["asset_serial_number"]} Creation - ${err.getResponse()}`] : [`${data.properties["asset_serial_number"]} - ${err.response?.data?.title || err.response?.data?.message || err.message}`]
        });
      }
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async createAssetInPdt(company_ifric_id: string, data: string[], req: Request) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      
      for (let i = 0; i < data.length; i++) {
        const response = await axios.get(`${this.ifricPlatformScorpioUrl}/${data[i]}`, { headers });
        console.log("IFRIC scorpio:", response.data);
        if (response.data) {
          try {
            //const responseModified = JSON.stringify(response.data);
            const reponsePDT = await axios.post(this.scorpioUrl, response.data, { headers });
            console.log("IFX post scorpio:", reponsePDT);

            if (reponsePDT.status == 201) {
              await axios.post(`${this.registryUrl}/auth/create-company-twin`,
                {
                  owner_company_ifric_id: company_ifric_id,
                  manufacturer_ifric_id: company_ifric_id,
                  asset_ifric_id: data[i],
                },
                {headers: registryHeaders}
              );
            }
          } catch (error) {
            if (error instanceof HttpException) {
              throw error;
            } else if(error.response) {
              throw new HttpException(error.response.data.title || error.response.data.message, error.response.status);
            } else {
              throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
            }
          }
        }
      }
      
      return {
        status: 201,
        message: "Assets Created Successfully"
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async importAssets(data: { company_ifric_id: string, user_email: string, assets: TemplateDescriptionDto[] }, req: Request) {
      let startTime = new Date(), successCount = 0, failureCount = 0;
      try {
        // check the model object limit before creating to avoid creation if limit is over
        const registryHeaders = {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': req.headers['authorization']
        };
        const subscriptionDppAccessResponse = await axios.get(`${this.registryUrl}/auth/get-subscription-dpp-access-by-company-ifric-id/${data.company_ifric_id}`, { headers: registryHeaders });
        
        if(subscriptionDppAccessResponse.data && !(subscriptionDppAccessResponse.data.asset_series_base_remaining > 0)) {
          throw new HttpException("Asset series limit exceeded please buy plan to add limits", HttpStatus.CONFLICT);
        } else if (data.assets.length > subscriptionDppAccessResponse.data.asset_series_base_remaining) {
          throw new HttpException(`There is only ${subscriptionDppAccessResponse.data.asset_series_base_remaining} asset series left please buy plan to add limits`, HttpStatus.CONFLICT);
        }
  
        let logDetails: string[] = [];
        // Create an array of promises for processing all assets
        const batchSize = 50; 
        const batchPromises = [];
        const createdModelObjects = new Set();
        for (let i = 0; i < data.assets.length; i += batchSize) {
          const batch = data.assets.slice(i, batchSize);
          batchPromises.push(
            (async () => {
              try {
                const assetResponses = await Promise.allSettled(
                  batch.map(async (asset) => {
                    const cleanKey = (key: string) => {
                      return key.replace(/\s*\([^)]*\)\s*$/, '');
                    };
                
                    const cleanedProperties = Object.entries(asset.properties).reduce((acc, [key, value]) => {
                      const cleanedKey = cleanKey(key);
                      acc[cleanedKey] = value;
                      return acc;
                    }, {} as Record<string, any>);
          
                    // Create a new data object with cleaned properties
                    const cleanedData = {
                      ...asset,
                      user_email: data.user_email,
                      import_mode: "File",
                      crud_mode: "create",
                      properties: cleanedProperties
                    };
                    cleanedData.properties['creation_date'] = moment().format("DD.MM.YYYY HH:mm:ss");
          
                    try {
                      // create model object for each asset data if its not exist
                      const checkModelObject = await this.pdtModel.find({product_name: asset.properties['product_name']})
                      if(!checkModelObject.length && !createdModelObjects.has(asset.properties["product_name"])) {
                        // add product name in set to avoid duplication
                        createdModelObjects.add(asset.properties["product_name"]);
                        const modelObjectData = {
                          type: asset.type,
                          company_id: data.company_ifric_id,
                          user_email: data.user_email,
                          product_name: asset.properties['product_name'],
                          import_mode: "File",
                          crud_mode: "create",
                          properties: asset.properties
                        };
                        await this.pdtModelService.create(modelObjectData, req);
                      }
  
                      // create asset for each asset data
                      const base64EncodedType = btoa(asset.type);
                      const response = await this.setAssetData(base64EncodedType, cleanedData, req);
                      
                      return { status: "success", message: `${asset.properties["asset_serial_number"]} - ${response.statusText}`};
                    } catch(err) {
                      if (err instanceof HttpException) {
                        const response = err.getResponse();
                        return { status: "error", message: `Error for Product ${asset.properties["asset_serial_number"]} Creation - ${response}`};
                      } else if(err.response) {
                        return { status: "error", message: `Error for Product ${asset.properties["asset_serial_number"]} Creation - ${err.response.data.title || err.response.data.message}`};
                      } else {
                        return { status: "error", message: `Error for Product ${asset.properties["asset_serial_number"]} Creation - ${err.message || err.response.data.message}`};
                      }
                    }
                  }) 
                )
  
                // Process batch results
                assetResponses.forEach(result => {
                  if (result.status === "fulfilled") {
                    if(result.value.status === "success") {
                      successCount++;
                    } else {
                      failureCount++;
                      logDetails.push(result.value?.message);
                    }
                  } else {
                    logDetails.push("Unknown error occurred");
                  }
                });
              } catch(err) {
                return [];
              }
            })()
          )
        }
  
        // Wait for all batch operations to complete
        await Promise.allSettled(batchPromises);
      
        await this.logService.create({
          company_ifric_id: data.company_ifric_id,
          user_email: data.user_email,
          import_mode: "File",
          crud_mode: "create",
          started_at: startTime,
          ended_at: new Date(),
          total_assets_passed: successCount,
          total_assets_failed: failureCount,
          unique_identifier: "import products",
          log_details: failureCount > 0 ? [`${successCount} Products Imported Successfully. ${failureCount} Products Import Failed`, ...logDetails] : [`${successCount} Products Imported Successfully.`]
        });
  
        return {
          success: true,
          status: 201,
          message: "assets imported successfully."
        }
      } catch(err) {
        await this.logService.create({
          company_ifric_id: data.company_ifric_id,
          user_email: data.user_email,
          import_mode: "File",
          crud_mode: "create",
          started_at: startTime,
          ended_at: new Date(),
          total_assets_passed: successCount,
          total_assets_failed: failureCount,
          unique_identifier: "import products",
          log_details: err instanceof HttpException ? [`Error for Import Products - ${err.getResponse()}`] : [`Error for Import Products - ${err.response?.data?.title || err.response?.data?.message || err.message}`]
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
  
  async cloneAsset(asset_ifric_id: string, data: { asset_serial_number: string, company_ifric_id: string, user_email: string }, req: Request) {
    const startTime = new Date();
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const assetData = await axios.get(`${this.scorpioUrl}/${asset_ifric_id}`,  {headers });

      if(assetData.data) {
        // update the asset serial number
        const assetSerialNumberKey = Object.keys(assetData.data).find(key => key.includes('asset_serial_number'));
        assetData.data[assetSerialNumberKey].value = data.asset_serial_number;
        assetData.data[`${assetSerialNumberKey.split('asset_serial_number')[0]}creation_date`].value = moment().format("DD.MM.YYYY HH:mm:ss");
        let assetCodeArr = this.assetCode.split('-');

        // fetch country to find region code.
        let companyDetails = await axios.get(`${this.registryUrl}/auth/get-company-details/${data.company_ifric_id}`,
          {headers : registryHeaders}
        );
        let countryCode = getCountryCode(companyDetails.data[0].country);
        let countryKey = Object.keys(countries).find(key => key == countryCode);
        let regionCode = countries[countryKey].continent;
        
        // fetch asset id from icid service
        let ifricResponse = await axios.post(`${this.icidUrl}/asset`, {
          dataspace_code: assetCodeArr[0],
          region_code: regionCode,
          object_type_code: assetCodeArr[2],
          object_sub_type_code: assetCodeArr[3],
          machine_serial_number: data.asset_serial_number,
          registration_number: companyDetails.data[0].registration_number
        }, {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        assetData.data.id = ifricResponse.data.urn_id;
        assetData.data["@context"] = this.context;
        
        try {
          //create new cloned asset
          const scorpioResponse = await axios.post(`${this.scorpioUrl}`, assetData.data, { headers });

          // add asset in company asset
          await axios.post(`${this.registryUrl}/auth/create-company-twin`,
            {
              manufacturer_ifric_id: data.company_ifric_id,
              asset_ifric_id: ifricResponse.data.urn_id
            },
            {headers : registryHeaders}
          );

          // add cloned asset in asset cache
          await this.pdtAssetCacheService.create({ ...assetData.data, company_ifric_id: data.company_ifric_id, isPDT: true }, req);

          await this.logService.create({
            company_ifric_id: data.company_ifric_id,
            user_email: data.user_email,
            import_mode: "Single",
            crud_mode: "create",
            started_at: startTime,
            ended_at: new Date(),
            total_assets_passed: 1,
            total_assets_failed: 0,
            unique_identifier: data.asset_serial_number,
            log_details: [`${data.asset_serial_number} Product Cloned Successfully.`]
          });

          return {
            success: true,
            status: scorpioResponse.status,
            statusText: scorpioResponse.statusText,
            id: ifricResponse.data.urn_id
          };
        } catch(err) {
          await axios.delete(`${this.icidUrl}/asset/${ifricResponse.data.urn_id}`);
          throw err;
        }
      }
    } catch(err) {
      await this.logService.create({
        company_ifric_id: data.company_ifric_id,
        user_email: data.user_email,
        import_mode: "Single",
        crud_mode: "create",
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 0,
        total_assets_failed: 1,
        unique_identifier: data.asset_serial_number,
        log_details: err instanceof HttpException ? [`Error for Product ${data.asset_serial_number} Cloning - ${err.getResponse()}`] : [`Error for Product ${data.asset_serial_number} Cloning - ${err.response?.data?.title || err.response?.data?.message || err.message}`]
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

  async createBatchCertificate(assetIds: string[], company_ifric_id: string, user_email: string, req: Request, privateKey?: string) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      // Fetch company subscription and subscription DPP access
      let companySubscriptionData: any = null, subscriptionDppAccessData: any = null;
      const companySubscriptionAndSubscriptionDppAccessResponse = await axios.get(`${this.registryUrl}/auth/get-company-subscription-and-subscription-dpp-access/${company_ifric_id}`, { headers: registryHeaders });
      companySubscriptionData = companySubscriptionAndSubscriptionDppAccessResponse.data?.company_subscription;
      subscriptionDppAccessData = companySubscriptionAndSubscriptionDppAccessResponse.data?.subscription_dpp_access;
      const totalCertCount = subscriptionDppAccessData.product_cert_base_remaining + subscriptionDppAccessData.product_cert_addon_remaining;
      
      if(companySubscriptionAndSubscriptionDppAccessResponse && companySubscriptionAndSubscriptionDppAccessResponse.data.company_subscription.current_term_ends_at) {
        // generate certificate for the above count of asset
        if(totalCertCount >= 50) {
          await this.certificateService.generateBatchWiseAssetCertificates(company_ifric_id, assetIds, user_email, req, privateKey);
        } else {
          if(totalCertCount <= 0) {
            throw new HttpException("product certificate limit exceeded please buy plan to add limits", HttpStatus.CONFLICT);
          } else {
            // send the required count of assetIds
            const batchAssetIds: string[] = assetIds.slice(0, totalCertCount);
            await this.certificateService.generateBatchWiseAssetCertificates(company_ifric_id, batchAssetIds, user_email, req, privateKey);
          }
        }
       
        // update the certificate count
        if(subscriptionDppAccessData.product_cert_base_remaining >= 50) {
          // reduce assetIds length if base_remaining is more than 50
          await axios.patch(`${this.registryUrl}/auth/update-subscription-dpp-access-by-company-subscription-id/${subscriptionDppAccessData.company_subscription_id}`, { $inc: { product_cert_base_remaining: - assetIds.length }}, { headers: registryHeaders });
        } else {
          // check cert count with asset count and take the least one.
          let remainingCount = assetIds.length > totalCertCount ? totalCertCount : assetIds.length;
          
          // if base_remaining is more than zero but less than 50 subtract with base_remaining
          if(subscriptionDppAccessData.product_cert_base_remaining > 0) {
            remainingCount -= subscriptionDppAccessData.product_cert_base_remaining;
            await axios.patch(`${this.registryUrl}/auth/update-subscription-dpp-access-by-company-subscription-id/${subscriptionDppAccessData.company_subscription_id}`, { $inc: {product_cert_base_remaining: - subscriptionDppAccessData.product_cert_base_remaining }}, { headers: registryHeaders });
          }
          
          // check if addon_remaining has more than zero and subtract with remaining count
          if(subscriptionDppAccessData.product_cert_addon_remaining > 0 && remainingCount > 0) {
            await axios.patch(`${this.registryUrl}/auth/update-subscription-dpp-access-by-company-subscription-id/${subscriptionDppAccessData.company_subscription_id}`, { $inc: {product_cert_addon_remaining: - remainingCount }}, { headers: registryHeaders });
          }
        }
        return { status: 201, message: "batch asset certificate created successfully"};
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

  async certifyModelAssets(data: { product_name: string, company_ifric_id: string, user_email: string, privateKey: string }, req: Request) {
    try {
      const productSpecificAssets = await this.pdtAssetCacheModel.find({company_ifric_id: data.company_ifric_id, product_name: data.product_name, archived: false, asset_cert_valid: false});
      if(!productSpecificAssets.length) {
        throw new HttpException(`No Assets found for the product ${data.product_name}`, HttpStatus.CONFLICT);
      }
      
      const assetIds: string[] = productSpecificAssets.map((asset) => asset.id);
      const batchSize = 50;
      const batchPromises = [];
      for(let i = 0; i < assetIds.length; i+= batchSize) {
        const batch = assetIds.slice(i, i + batchSize);
  
        batchPromises.push(
          (async () => {
            try {
              await this.createBatchCertificate(batch, data.company_ifric_id, data.user_email, req);
            } catch(err) {
              if (err instanceof HttpException) {
                throw err;
              } else if(err.response) {
                throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
              } else {
                throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
              }
            }
          })()
        );
      }

      await Promise.allSettled(batchPromises);
      return { status: 201, message: "certificate created for all product specific assets"};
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

  async updateAssetById(id: string, data, req: Request) {
    const startTime = new Date();
    let unique_identifier = "";
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        Accept: 'application/ld+json',
      };
      let flag = true;
      const productKey = Object.keys(data.updatedData).find(key => key.includes("product_name"));
      if (productKey) {
        let productName = data.updatedData[productKey];
        let checkUrl = `${this.scorpioUrl}?type=${data.updatedData.type}&q=${productKey}==%22${productName}%22`;
        let assetData = await axios.get(checkUrl, { headers });

        if (assetData.data.length) {
          flag = false;
        }
      }
      if (flag) {
        // get the url for translation
        const urlResponse = await axios.get(this.context, {
          headers: {
            'Accept': 'application/json',
          },
        });

        // fetch template data 
        const templateData = await this.mongoTemplatesService.getTemplateByType(data.type);

        if (!templateData || templateData.length === 0) {
          throw new HttpException("Template not found", HttpStatus.NOT_FOUND);
        }

        type TranslationType = { default: boolean; value: string };
        const productNameData = data.updatedData["product_name"] || data.updatedData["product_name_translations"]
        const productName = typeof productNameData === "object"
        ? (Object.values(productNameData) as TranslationType[]).find(t => t.default)?.value
        : productNameData;

        const [ customAssetProperties, customModelProperties ] = await Promise.all([
          this.mongoTemplatesService.getAssetCreationCustomProperties(data.company_ifric_id, btoa(templateData.$id), productName),
          this.mongoTemplatesService.getModelCreationCustomProperties(data.company_ifric_id, btoa(templateData.$id))
        ])

        if (customAssetProperties.length) {
          const customPropsObj = JSON.parse(customAssetProperties[0].properties);
          templateData.properties = {
            ...templateData.properties,
            ...customPropsObj
          };
        }

        if (customModelProperties.length) {
          const customPropsObj = JSON.parse(customModelProperties[0].properties);
          templateData.properties = {
            ...templateData.properties,
            ...customPropsObj
          };
        }

        const templateProperties = templateData.properties;
        
        const contextUrl = urlResponse.data['@context'][1]['@vocab'];
        let updatedData = {};
        
        let assetData = await this.getAssetDataById(id, req);
      
        Object.keys(data.updatedData).forEach(key => {
          if(key === 'asset_count') {
            return;
          }
          const actualKey = Object.keys(assetData).find(assetDataKey => assetDataKey.includes(key.replace(":", "#")));
          if(actualKey && assetData[actualKey]) {
            // check whether the value has translations. If yes change the required format.
            if(templateProperties[key] && templateProperties[key].translation && typeof data.updatedData[key] === 'object') {
              let translationData = [], value = "";
              Object.keys(data.updatedData[key]).forEach(translationKey => {
                const translationValue = data.updatedData[key][translationKey];
                // set the default value
                if(translationValue.default) {
                  value = translationValue.value
                }
                const obj = {
                  [`${contextUrl}default`]: translationValue.default,
                  [`${contextUrl}language`]: translationKey,
                  "value": translationValue.value
                }
                translationData.push(obj);
              })
              updatedData[actualKey] = { ...assetData[actualKey], [`${contextUrl}translation`]: {type: 'Property', value: translationData}, value };
            } else {
              if(templateProperties[key] && templateProperties[key].segment === "realtime") {
                const newObj = {};
                Object.keys(data.updatedData[key]).forEach((realtimeKey) => {
                  newObj[`${contextUrl}${realtimeKey}`] = (data.updatedData[key][realtimeKey] === null || data.updatedData[key][realtimeKey] === "null") ? "" : data.updatedData[key][realtimeKey];
                })
                updatedData[actualKey] = { ...assetData[actualKey], ...newObj };
              } else if(templateProperties[key] && templateProperties[key].segment === "component") {
                updatedData[actualKey] = { ...assetData[actualKey], object: data.updatedData[key] };
              } else {
                updatedData[actualKey] = { ...assetData[actualKey], value: data.updatedData[key] ?? "NULL" };
              }
            }
          } else {
            if(templateProperties[key]) {
              const defaultValues = {
                type: "Property",
                [`${contextUrl}model`]: templateProperties[key].model,
                [`${contextUrl}segment`]: templateProperties[key].segment,
                [`${contextUrl}owner_ref`]: templateProperties[key].owner_ref,
                value: "NULL"
              }
              
              if(templateProperties[key].translation && typeof data.updatedData[key] === 'object') {
                let translationData = [], value = "";
                Object.keys(data.updatedData[key]).forEach(translationKey => {
                  const translationValue = data.updatedData[key][translationKey];
                  // set the default value
                  if(translationValue.default) {
                    value = translationValue.value
                  }
                  const obj = {
                    [`${contextUrl}default`]: translationValue.default,
                    [`${contextUrl}language`]: translationKey,
                    "value": translationValue.value
                  }
                  translationData.push(obj);
                })
                updatedData[`${contextUrl}${key}`] = { ...defaultValues, [`${contextUrl}translation`]: {type: 'Property', value: translationData}, value };
              } else {
                // if newly added custom field data
                if(templateProperties[key] && templateProperties[key].segment === "realtime") {
                  const newObj = {};
                  Object.keys(data.updatedData[key]).forEach((realtimeKey) => {
                    newObj[`${contextUrl}${realtimeKey}`] = {
                      type: "Property",
                      value: (data.updatedData[key][realtimeKey] === null || data.updatedData[key][realtimeKey] === "null") ? "" : data.updatedData[key][realtimeKey]
                    };
                  })
                  updatedData[`${contextUrl}${key}`] = { 
                    ...defaultValues, 
                    ...newObj,
                    [`${contextUrl}functionTopic`]: { type: 'Property', value: templateProperties[key].functionTopic ?? ""},
                    [`${contextUrl}customConfig`]: { type: 'Property', value: (data.updatedData[key].customConfig === undefined || data.updatedData[key].customConfig === "null" || data.properties[key].customConfig === null) ? "" : data.properties[key].customConfig }
                   };
                } else if(templateProperties[key] && templateProperties[key].segment === "component") {
                  updatedData[`${contextUrl}${key}`] = { 
                    ...defaultValues, 
                    object: data.updatedData[key],
                    [`${contextUrl}type`]: "Relationship", 
                    [`${contextUrl}class`]: { type: 'Property', value: templateProperties[key].class },
                    [`${contextUrl}relationship`]: {type: 'Property', value: templateProperties[key].relationship},
                    [`${contextUrl}relationship_type`]: { type: 'Property', value: templateProperties[key].relationship_type } 
                  };
                } else {
                  updatedData[`${contextUrl}${key}`] = { ...defaultValues, value: data.updatedData[key] ?? "NULL" };
                }
              }
            }
          }
        });
        updatedData['@context'] = this.context;
        const url = this.scorpioUrl + '/' + id + '/attrs';
        const response = await axios.post(url, updatedData, { headers });

        // update asset cache data after asset update
        await this.pdtAssetCacheService.update(id, updatedData);

        if(!data.isModelUpdate) {
          const serialNumberKey = Object.keys(assetData).find(key => key.includes('asset_serial_number'));
          unique_identifier = assetData[serialNumberKey].value
          await this.logService.create({
            company_ifric_id: data.company_ifric_id,
            user_email: data.user_email,
            import_mode: data.import_mode,
            crud_mode: data.crud_mode,
            started_at: startTime,
            ended_at: new Date(),
            total_assets_passed: 1,
            total_assets_failed: 0,
            unique_identifier,
            log_details: [`${assetData[serialNumberKey].value} Product Updated Successfully`]
          });
        }
        
        return {
          status: response.status,
          data: response.data
        }
      } else {
        throw new HttpException("Product Name Already Exists", HttpStatus.CONFLICT);
      }
    } catch (err) {
      console.log("err ",err.response.data)
      const errorString = `Error for Update Product ${unique_identifier}`;
      if(data.import_mode !== 'Batch' || !data.isModelUpdate) {
        await this.logService.create({
          company_ifric_id: data.company_ifric_id,
          user_email: data.user_email,
          import_mode: data.import_mode,
          crud_mode: data.crud_mode,
          started_at: startTime,
          ended_at: new Date(),
          total_assets_passed: 0,
          total_assets_failed: 1,
          log_details: err instanceof HttpException ? [`${errorString} - ${err.getResponse()}`] : [`${errorString} - ${err.response?.data?.title || err.response?.data?.message || err.message}`]
        });
      }
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async updateProductByModel(data) {
    const startTime = new Date();
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        Accept: 'application/ld+json',
      };

      // get the url for translation
      const urlResponse = await axios.get(this.context, {
        headers: {
          'Accept': 'application/json',
        },
      });

      // fetch template data 
      const templateData = await this.mongoTemplatesService.getTemplateByType(data.type);

      if (!templateData || templateData.length === 0) {
        throw new HttpException("Template not found", HttpStatus.NOT_FOUND);
      }

      type TranslationType = { default: boolean; value: string };
      const productNameData = data.updatedData["product_name"] || data.updatedData["product_name_translations"]
      const productName = typeof productNameData === "object"
      ? (Object.values(productNameData) as TranslationType[]).find(t => t.default)?.value
      : productNameData;

      const [ customAssetProperties, customModelProperties ] = await Promise.all([
        this.mongoTemplatesService.getAssetCreationCustomProperties(data.company_ifric_id, btoa(templateData.$id), productName),
        this.mongoTemplatesService.getModelCreationCustomProperties(data.company_ifric_id, btoa(templateData.$id))
      ])

      if (customAssetProperties.length) {
        const customPropsObj = JSON.parse(customAssetProperties[0].properties);
        templateData.properties = {
          ...templateData.properties,
          ...customPropsObj
        };
      }

      if (customModelProperties.length) {
        const customPropsObj = JSON.parse(customModelProperties[0].properties);
        templateData.properties = {
          ...templateData.properties,
          ...customPropsObj
        };
      }

      const templateProperties = templateData.properties;
      const contextUrl = urlResponse.data['@context'][1]['@vocab'];

      const assetData = await this.pdtAssetCacheModel.find({ company_ifric_id: data.company_ifric_id, product_name: data.product_name, archived: false });
      const logDetails = [];
      let successCount = 0, failureCount = 0;
      if (assetData) {
        const batchSize = 50;
        const batchPromises = [];
        for (let i = 0; i < assetData.length; i += batchSize) {
          const batch = assetData.slice(i, i + batchSize);

          batchPromises.push(
            (async () => {
              try {
                // Fetch asset details using Promise.allSettled
                const assetResponses = await Promise.allSettled(
                  batch.map(async (asset) => {
                    try {
                      let updatedData = {};
                      const fetchUrl = this.scorpioUrl + '/' + asset.id;
                      let fetchResponse = await axios.get(fetchUrl, { headers });
                      const assetData = fetchResponse.data;
                    
                      Object.keys(data.updatedData).forEach(key => {
                        if(key === 'asset_count') {
                          return;
                        }
                        const actualKey = Object.keys(assetData).find(assetDataKey => assetDataKey.includes(key.replace(":", "#")));
                        if(actualKey && assetData[actualKey]) {
                          // check whether the value has translations. If yes change the required format.
                          if(templateProperties[key] && templateProperties[key].translation && typeof data.updatedData[key] === 'object') {
                            let translationData = [], value = "";
                            Object.keys(data.updatedData[key]).forEach(translationKey => {
                              const translationValue = data.updatedData[key][translationKey];
                              // set the default value
                              if(translationValue.default) {
                                value = translationValue.value
                              }
                              const obj = {
                                [`${contextUrl}default`]: translationValue.default,
                                [`${contextUrl}language`]: translationKey,
                                "value": translationValue.value
                              }
                              translationData.push(obj);
                            })
                            updatedData[actualKey] = { ...assetData[actualKey], [`${contextUrl}translation`]: {type: 'Property', value: translationData}, value };
                          } else {
                            if(templateProperties[key] && templateProperties[key].segment === "realtime") {
                              const newObj = {};
                              Object.keys(data.updatedData[key]).forEach((realtimeKey) => {
                                newObj[`${contextUrl}${realtimeKey}`] = (data.updatedData[key][realtimeKey] === null || data.updatedData[key][realtimeKey] === "null") ? "" : data.updatedData[key][realtimeKey];
                              })
                              updatedData[actualKey] = { ...assetData[actualKey], ...newObj };
                            } else if(templateProperties[key] && templateProperties[key].segment === "component") {
                              updatedData[actualKey] = { ...assetData[actualKey], object: data.updatedData[key] };
                            } else {
                              updatedData[actualKey] = { ...assetData[actualKey], value: data.updatedData[key] ?? "NULL" };
                            }
                          }
                        } else {
                          if(templateProperties[key]) {
                            const defaultValues = {
                              type: "Property",
                              [`${contextUrl}model`]: templateProperties[key].model,
                              [`${contextUrl}segment`]: templateProperties[key].segment,
                              [`${contextUrl}owner_ref`]: templateProperties[key].owner_ref,
                              value: "NULL"
                            }
                            
                            if(templateProperties[key].translation && typeof data.updatedData[key] === 'object') {
                              let translationData = [], value = "";
                              Object.keys(data.updatedData[key]).forEach(translationKey => {
                                const translationValue = data.updatedData[key][translationKey];
                                // set the default value
                                if(translationValue.default) {
                                  value = translationValue.value
                                }
                                const obj = {
                                  [`${contextUrl}default`]: translationValue.default,
                                  [`${contextUrl}language`]: translationKey,
                                  "value": translationValue.value
                                }
                                translationData.push(obj);
                              })
                              updatedData[`${contextUrl}${key}`] = { ...defaultValues, [`${contextUrl}translation`]: {type: 'Property', value: translationData}, value };
                            } else {
                              // if newly added custom field data
                              if(templateProperties[key] && templateProperties[key].segment === "realtime") {
                                const newObj = {};
                                Object.keys(data.updatedData[key]).forEach((realtimeKey) => {
                                  newObj[`${contextUrl}${realtimeKey}`] = {
                                    type: "Property",
                                    value: (data.updatedData[key][realtimeKey] === null || data.updatedData[key][realtimeKey] === "null") ? "" : data.updatedData[key][realtimeKey]
                                  };
                                })
                                updatedData[`${contextUrl}${key}`] = { 
                                  ...defaultValues, 
                                  ...newObj,
                                  [`${contextUrl}functionTopic`]: { type: 'Property', value: templateProperties[key].functionTopic ?? ""},
                                  [`${contextUrl}customConfig`]: { type: 'Property', value: (data.updatedData[key].customConfig === undefined || data.updatedData[key].customConfig === "null" || data.properties[key].customConfig === null) ? "" : data.properties[key].customConfig }
                                };
                              } else if(templateProperties[key] && templateProperties[key].segment === "component") {
                                updatedData[`${contextUrl}${key}`] = { 
                                  ...defaultValues, 
                                  object: data.updatedData[key],
                                  [`${contextUrl}type`]: "Relationship", 
                                  [`${contextUrl}class`]: { type: 'Property', value: templateProperties[key].class },
                                  [`${contextUrl}relationship`]: {type: 'Property', value: templateProperties[key].relationship},
                                  [`${contextUrl}relationship_type`]: { type: 'Property', value: templateProperties[key].relationship_type } 
                                };
                              } else {
                                updatedData[`${contextUrl}${key}`] = { ...defaultValues, value: data.updatedData[key] ?? "NULL" };
                              }
                            }
                          }
                        }
                      });
                      updatedData['@context'] = this.context;
                      const url = this.scorpioUrl + '/' + asset.id + '/attrs';
                      const response = await axios.post(url, updatedData, { headers });

                      // update asset cache data after asset update
                      await this.pdtAssetCacheService.update(asset.id, updatedData);
                      return { status: "success", message: `${asset.asset_serial_number} - ${response.statusText}`};
                    } catch (err) {
                      if (err instanceof HttpException) {
                        return { status: "error", message: `Error for Update Product ${asset.asset_serial_number} - ${err.getResponse()}` };
                      } else if (err.response) {
                        return { status: "error", message: `Error for Update Product ${asset.asset_serial_number} - ${err.response.data.title || err.response.data.message}` };
                      } else {
                        return { status: "error", message: `Error for Update Product ${asset.asset_serial_number} - ${err.message || err.response?.data?.message}` };
                      }
                    }
                  })
                );

                assetResponses.forEach(result => {
                  if (result.status === "fulfilled") {
                    if (result.value.status === "success") {
                      successCount++;
                    } else {
                      failureCount++;
                      logDetails.push(result.value?.message);
                    }
                  } else {
                    logDetails.push("Unknown error occurred");
                  }
                });
              } catch (err) {
                // In case of any errors, return an empty array for this batch
                return [];
              }
            })()
          );
        }

        // Wait for all batch operations to complete
        await Promise.allSettled(batchPromises);
      }

      await this.logModel.findOneAndUpdate(
        { company_ifric_id: data.company_ifric_id, user_email: data.user_email, import_mode: "MO", crud_mode: "update", unique_identifier: data.product_name },
        {
          $set: {
            company_ifric_id: data.company_ifric_id,
            user_email: data.user_email,
            import_mode: data.import_mode,
            crud_mode: data.crud_mode,
            started_at: startTime,
            ended_at: new Date(),
            total_assets_passed: successCount,
            total_assets_failed: failureCount,
            unique_identifier: "bulk product update",
            log_details: failureCount > 0
              ? [`${data.product_name} Model Updated Successfully`, `${successCount} Products Updated Successfully. ${failureCount} Products Updation Failed`, ...logDetails]
              : [`${data.product_name} Model Updated Successfully`, `${successCount} Products Updated Successfully.`]
          }
        },
        { 
          new: true,
          _id: -1 
        }
      );
      return {
        status: 204,
        data: "products updated successfully"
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

  async generatePdt(id: string, data, req: Request) {
    const startTime = new Date();
    let unique_identifier = "";
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        Accept: 'application/ld+json',
      };

      const ifricHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };

      let flag = true;
      const productKey = Object.keys(data.updatedData).find(key => key.includes("product_name"));
      if (productKey) {
        let productName = data.updatedData[productKey];
        let checkUrl = `${this.scorpioUrl}?type=${data.updatedData.type}&q=${productKey}==%22${productName}%22`;
        let assetData = await axios.get(checkUrl, { headers });

        if (assetData.data.length) {
          flag = false;
        }
      }
      if (flag) {
        // get the url for translation
        const urlResponse = await axios.get(this.context, {
          headers: {
            'Accept': 'application/json',
          },
        });

        // fetch template data 
        const templateData = await this.mongoTemplatesService.getTemplateByType(data.type);

        if (!templateData || templateData.length === 0) {
          throw new HttpException("Template not found", HttpStatus.NOT_FOUND);
        }

        type TranslationType = { default: boolean; value: string };
        const productNameData = data.updatedData["product_name"] || data.updatedData["product_name_translations"]
        const productName = typeof productNameData === "object"
        ? (Object.values(productNameData) as TranslationType[]).find(t => t.default)?.value
        : productNameData;

        const [ customAssetProperties, customModelProperties ] = await Promise.all([
          this.mongoTemplatesService.getAssetCreationCustomProperties(data.company_ifric_id, btoa(templateData.$id), productName),
          this.mongoTemplatesService.getModelCreationCustomProperties(data.company_ifric_id, btoa(templateData.$id))
        ])

        if (customAssetProperties.length) {
          const customPropsObj = JSON.parse(customAssetProperties[0].properties);
          templateData.properties = {
            ...templateData.properties,
            ...customPropsObj
          };
        }

        if (customModelProperties.length) {
          const customPropsObj = JSON.parse(customModelProperties[0].properties);
          templateData.properties = {
            ...templateData.properties,
            ...customPropsObj
          };
        }

        const templateProperties = templateData.properties;
        
        const contextUrl = urlResponse.data['@context'][1]['@vocab'];
        let updatedData: Record<string,any> = {};
        
        let assetData = await this.getAssetDataById(id, req);
      
        for(let key in templateProperties) {
          if(key === 'asset_count') {
            return;
          }
          const actualKey = Object.keys(assetData).find(assetDataKey => assetDataKey.includes(key.replace(":", "#")));
          if(actualKey && assetData[actualKey]) {
            // check whether the value has translations. If yes change the required format.
            if(templateProperties[key] && templateProperties[key].translation && typeof data.updatedData[key] === 'object') {
              let translationData = [], value = "";
              Object.keys(data.updatedData[key]).forEach(translationKey => {
                const translationValue = data.updatedData[key][translationKey];
                // set the default value
                if(translationValue.default) {
                  value = translationValue.value
                }
                const obj = {
                  [`${contextUrl}default`]: translationValue.default,
                  [`${contextUrl}language`]: translationKey,
                  "value": translationValue.value
                }
                translationData.push(obj);
              })
              updatedData[actualKey] = { ...assetData[actualKey], [`${contextUrl}translation`]: {type: 'Property', value: translationData}, value };
            } else {
              if(templateProperties[key] && templateProperties[key].segment === "realtime") {
                const newObj = {};
                Object.keys(data.updatedData[key]).forEach((realtimeKey) => {
                  newObj[`${contextUrl}${realtimeKey}`] = (data.updatedData[key][realtimeKey] === null || data.updatedData[key][realtimeKey] === "null") ? "" : data.updatedData[key][realtimeKey];
                })
                updatedData[actualKey] = { ...assetData[actualKey], ...newObj };
              } else if(templateProperties[key] && templateProperties[key].segment === "component") {
                updatedData[actualKey] = { ...assetData[actualKey], object: data.updatedData[key] };
              } else {
                updatedData[actualKey] = { ...assetData[actualKey], value: data.updatedData[key] ?? assetData[actualKey].value };
              }
            }
          } else {
            // if any new data added
            if(templateProperties[key] && data.updatedData[key]) {
              const defaultValues = {
                type: "Property",
                [`${contextUrl}model`]: templateProperties[key].model,
                [`${contextUrl}segment`]: templateProperties[key].segment,
                [`${contextUrl}owner_ref`]: templateProperties[key].owner_ref,
                value: "NULL"
              }
              
              if(templateProperties[key].translation && typeof data.updatedData[key] === 'object') {
                let translationData = [], value = "";
                Object.keys(data.updatedData[key]).forEach(translationKey => {
                  const translationValue = data.updatedData[key][translationKey];
                  // set the default value
                  if(translationValue.default) {
                    value = translationValue.value
                  }
                  const obj = {
                    [`${contextUrl}default`]: translationValue.default,
                    [`${contextUrl}language`]: translationKey,
                    "value": translationValue.value
                  }
                  translationData.push(obj);
                })
                updatedData[`${contextUrl}${key}`] = { ...defaultValues, [`${contextUrl}translation`]: {type: 'Property', value: translationData}, value };
              } else {
                // if newly added custom field data
                if(templateProperties[key] && templateProperties[key].segment === "realtime") {
                  const newObj = {};
                  Object.keys(data.updatedData[key]).forEach((realtimeKey) => {
                    newObj[`${contextUrl}${realtimeKey}`] = {
                      type: "Property",
                      value: (data.updatedData[key][realtimeKey] === null || data.updatedData[key][realtimeKey] === "null") ? "" : data.updatedData[key][realtimeKey]
                    };
                  })
                  updatedData[`${contextUrl}${key}`] = {
                    ...defaultValues, 
                    ...newObj,
                    [`${contextUrl}functionTopic`]: { type: 'Property', value: templateProperties[key].functionTopic ?? ""},
                    [`${contextUrl}customConfig`]: { type: 'Property', value: (data.updatedData[key].customConfig === undefined || data.updatedData[key].customConfig === "null" || data.properties[key].customConfig === null) ? "" : data.properties[key].customConfig }
                   };
                } else if(templateProperties[key] && templateProperties[key].segment === "component") {
                  updatedData[`${contextUrl}${key}`] = { 
                    ...defaultValues, 
                    object: data.updatedData[key],
                    [`${contextUrl}type`]: "Relationship",
                    [`${contextUrl}class`]: { type: 'Property', value: templateProperties[key].class },
                    [`${contextUrl}relationship`]: {type: 'Property', value: templateProperties[key].relationship},
                    [`${contextUrl}relationship_type`]: { type: 'Property', value: templateProperties[key].relationship_type } 
                  };
                } else {
                  updatedData[`${contextUrl}${key}`] = { ...defaultValues, value: data.updatedData[key] };
                }
              }
            } else if (templateProperties[key].segment==="component") {
              updatedData[`${contextUrl}${key}`] = {
                [`${contextUrl}type`]: "Relationship",
                object: "NULL",
                [`${contextUrl}segment`]: { type: 'Property', value: templateProperties[key].segment },
                [`${contextUrl}model`]: { type: 'Property', value: templateProperties[key].model },
                [`${contextUrl}class`]: { type: 'Property', value: templateProperties[key].class },
                [`${contextUrl}owner_ref`]: { type: 'Property', value: templateProperties[key].owner_ref },
                [`${contextUrl}relationship`]: {type: 'Property', value: templateProperties[key].relationship},
                [`${contextUrl}relationship_type`]: { type: 'Property', value: templateProperties[key].relationship_type }
              }
            } else if (templateProperties[key].segment === "realtime") {
              updatedData[`${contextUrl}${key}`] = {
                [`${contextUrl}type`]: "Property",
                value: "NULL",
                [`${contextUrl}segment`]: { type: 'Property', value: templateProperties[key].segment },
                [`${contextUrl}model`]: { type: 'Property', value: templateProperties[key].model },
                [`${contextUrl}owner_ref`]: { type: 'Property', value: templateProperties[key].owner_ref },
                [`${contextUrl}bindingPoint`]: { type: 'Property', value: ""},
                [`${contextUrl}dataType`]: { type: 'Property', value: "" },
                [`${contextUrl}accuracy`]: { type: 'Property', value: templateProperties[key].accuracy },
                [`${contextUrl}unit`]: { type: 'Property', value: templateProperties[key].unit ?? ""},
                [`${contextUrl}functionTopic`]: { type: 'Property', value: templateProperties[key].functionTopic },
                [`${contextUrl}customConfig`]: { type: 'Property', value: (templateProperties[key].customConfig === undefined || templateProperties[key].customConfig === "null" || templateProperties.customConfig === null) ? "" : templateProperties[key].customConfig},
              };
            }
          }
        }
        
        updatedData['@context'] = this.context;
        const url = this.scorpioUrl + '/' + id + '/attrs';
        const response = await axios.post(url, updatedData, { headers });

        // update asset cache data after asset update
        // set pdt to true when updated.
        updatedData.isPDT = true;
        await this.pdtAssetCacheService.update(id, updatedData);

        // create company twin twin for dpp product
        await axios.post(`${this.registryUrl}/auth/create-company-twin`,
          {
            owner_company_ifric_id: data.company_ifric_id,
            manufacturer_ifric_id: data.company_ifric_id,
            asset_ifric_id: id,
          },
          {headers: ifricHeaders}
        );

        const serialNumberKey = Object.keys(assetData).find(key => key.includes('asset_serial_number'));
        unique_identifier = assetData[serialNumberKey].value
        await this.logService.create({
          company_ifric_id: data.company_ifric_id,
          user_email: data.user_email,
          import_mode: data.import_mode,
          crud_mode: data.crud_mode,
          started_at: startTime,
          ended_at: new Date(),
          total_assets_passed: 1,
          total_assets_failed: 0,
          unique_identifier,
          log_details: [`${assetData[serialNumberKey].value} Product Converted to PDT Successfully`]
        });
        
        return {
          status: response.status,
          data: response.data
        }
      } else {
        throw new HttpException("Product Name Already Exists", HttpStatus.CONFLICT);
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

  async generateBulkPdt(data, req: Request) {
    const startTime = new Date();
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        Accept: 'application/ld+json',
      };

      const ifricHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const assetData = await this.pdtAssetCacheModel.find({ company_ifric_id: data.company_ifric_id, product_name: data.product_name, archived: false });
      const logDetails = [];
      let successCount = 0, failureCount = 0;
      if (assetData) {
        const batchSize = 50;
        const batchPromises = [];
        // fetch template data 
        const templateData = await this.mongoTemplatesService.getTemplateByType(data.type);

        if (!templateData || templateData.length === 0) {
          throw new HttpException("Template not found", HttpStatus.NOT_FOUND);
        }

        type TranslationType = { default: boolean; value: string };
        const productNameData = data.updatedData["product_name"] || data.updatedData["product_name_translations"]
        const productName = typeof productNameData === "object"
        ? (Object.values(productNameData) as TranslationType[]).find(t => t.default)?.value
        : productNameData;

        const [ customAssetProperties, customModelProperties ] = await Promise.all([
          this.mongoTemplatesService.getAssetCreationCustomProperties(data.company_ifric_id, btoa(templateData.$id), productName),
          this.mongoTemplatesService.getModelCreationCustomProperties(data.company_ifric_id, btoa(templateData.$id))
        ])

        if (customAssetProperties.length) {
          const customPropsObj = JSON.parse(customAssetProperties[0].properties);
          templateData.properties = {
            ...templateData.properties,
            ...customPropsObj
          };
        }

        if (customModelProperties.length) {
          const customPropsObj = JSON.parse(customModelProperties[0].properties);
          templateData.properties = {
            ...templateData.properties,
            ...customPropsObj
          };
        }

        const templateProperties = templateData.properties;

        // get the context url
        const urlResponse = await axios.get(this.context, {
          headers: {
            'Accept': 'application/json',
          },
        });
        
        const contextUrl = urlResponse.data['@context'][1]['@vocab'];

        for (let i = 0; i < assetData.length; i += batchSize) {
          const batch = assetData.slice(i, i + batchSize);
          batchPromises.push(
            (async () => {
              try {
                // Fetch asset details using Promise.allSettled
                const assetResponses = await Promise.allSettled(
                  batch.map(async (asset) => {
                    try {
                      let updatedData: Record<string,any> = {};

                      const fetchUrl = this.scorpioUrl + '/' + asset.id;
                      let fetchResponse = await axios.get(fetchUrl, { headers });
                      const assetData = fetchResponse.data;
                      for(let key in templateProperties) {
                        if(key === 'asset_count') {
                          return;
                        }
                        const actualKey = Object.keys(assetData).find(assetDataKey => assetDataKey.includes(key.replace(":", "#")));
                        if(actualKey && assetData[actualKey]) {
                          // check whether the value has translations. If yes change the required format.
                          if(templateProperties[key] && templateProperties[key].translation && typeof data.updatedData[key] === 'object') {
                            let translationData = [], value = "";
                            Object.keys(data.updatedData[key]).forEach(translationKey => {
                              const translationValue = data.updatedData[key][translationKey];
                              // set the default value
                              if(translationValue.default) {
                                value = translationValue.value
                              }
                              const obj = {
                                [`${contextUrl}default`]: translationValue.default,
                                [`${contextUrl}language`]: translationKey,
                                "value": translationValue.value
                              }
                              translationData.push(obj);
                            })
                            updatedData[actualKey] = { ...assetData[actualKey], [`${contextUrl}translation`]: {type: 'Property', value: translationData}, value };
                          } else {
                            if(templateProperties[key] && templateProperties[key].segment === "realtime") {
                              const newObj = {};
                              Object.keys(data.updatedData[key]).forEach((realtimeKey) => {
                                newObj[`${contextUrl}${realtimeKey}`] = (data.updatedData[key][realtimeKey] === null || data.updatedData[key][realtimeKey] === "null") ? "" : data.updatedData[key][realtimeKey];
                              })
                              updatedData[actualKey] = { ...assetData[actualKey], ...newObj };
                            } else if(templateProperties[key] && templateProperties[key].segment === "component") {
                              updatedData[actualKey] = { ...assetData[actualKey], object: data.updatedData[key] };
                            } else {
                              updatedData[actualKey] = { ...assetData[actualKey], value: data.updatedData[key] ?? assetData[actualKey].value };
                            }
                          }
                        } else {
                          // if any new data added
                          if(templateProperties[key] && data.updatedData[key]) {
                            const defaultValues = {
                              type: "Property",
                              [`${contextUrl}model`]: templateProperties[key].model,
                              [`${contextUrl}segment`]: templateProperties[key].segment,
                              [`${contextUrl}owner_ref`]: templateProperties[key].owner_ref,
                              value: "NULL"
                            }
                            
                            if(templateProperties[key].translation && typeof data.updatedData[key] === 'object') {
                              let translationData = [], value = "";
                              Object.keys(data.updatedData[key]).forEach(translationKey => {
                                const translationValue = data.updatedData[key][translationKey];
                                // set the default value
                                if(translationValue.default) {
                                  value = translationValue.value
                                }
                                const obj = {
                                  [`${contextUrl}default`]: translationValue.default,
                                  [`${contextUrl}language`]: translationKey,
                                  "value": translationValue.value
                                }
                                translationData.push(obj);
                              })
                              updatedData[`${contextUrl}${key}`] = { ...defaultValues, [`${contextUrl}translation`]: {type: 'Property', value: translationData}, value };
                            } else {
                              // if newly added custom field data
                              if(templateProperties[key] && templateProperties[key].segment === "realtime") {
                                const newObj = {};
                                Object.keys(data.updatedData[key]).forEach((realtimeKey) => {
                                  newObj[`${contextUrl}${realtimeKey}`] = {
                                    type: "Property",
                                    value: (data.updatedData[key][realtimeKey] === null || data.updatedData[key][realtimeKey] === "null") ? "" : data.updatedData[key][realtimeKey]
                                  };
                                })
                                updatedData[`${contextUrl}${key}`] = {
                                  ...defaultValues, 
                                  ...newObj,
                                  [`${contextUrl}functionTopic`]: { type: 'Property', value: templateProperties[key].functionTopic ?? ""},
                                  [`${contextUrl}customConfig`]: { type: 'Property', value: (data.updatedData[key].customConfig === undefined || data.updatedData[key].customConfig === "null" || data.properties[key].customConfig === null) ? "" : data.properties[key].customConfig }
                                };
                              } else if(templateProperties[key] && templateProperties[key].segment === "component") {
                                updatedData[`${contextUrl}${key}`] = { 
                                  ...defaultValues, 
                                  object: data.updatedData[key],
                                  [`${contextUrl}type`]: "Relationship",
                                  [`${contextUrl}class`]: { type: 'Property', value: templateProperties[key].class },
                                  [`${contextUrl}relationship`]: {type: 'Property', value: templateProperties[key].relationship},
                                  [`${contextUrl}relationship_type`]: { type: 'Property', value: templateProperties[key].relationship_type } 
                                };
                              } else {
                                updatedData[`${contextUrl}${key}`] = { ...defaultValues, value: data.updatedData[key] };
                              }
                            }
                          } else if (templateProperties[key].segment==="component") {
                            updatedData[`${contextUrl}${key}`] = {
                              [`${contextUrl}type`]: "Relationship",
                              object: "NULL",
                              [`${contextUrl}segment`]: { type: 'Property', value: templateProperties[key].segment },
                              [`${contextUrl}model`]: { type: 'Property', value: templateProperties[key].model },
                              [`${contextUrl}class`]: { type: 'Property', value: templateProperties[key].class },
                              [`${contextUrl}owner_ref`]: { type: 'Property', value: templateProperties[key].owner_ref },
                              [`${contextUrl}relationship`]: {type: 'Property', value: templateProperties[key].relationship},
                              [`${contextUrl}relationship_type`]: { type: 'Property', value: templateProperties[key].relationship_type }
                            }
                          } else if (templateProperties[key].segment === "realtime") {
                            updatedData[`${contextUrl}${key}`] = {
                              [`${contextUrl}type`]: "Property",
                              value: "NULL",
                              [`${contextUrl}segment`]: { type: 'Property', value: templateProperties[key].segment },
                              [`${contextUrl}model`]: { type: 'Property', value: templateProperties[key].model },
                              [`${contextUrl}owner_ref`]: { type: 'Property', value: templateProperties[key].owner_ref },
                              [`${contextUrl}bindingPoint`]: { type: 'Property', value: ""},
                              [`${contextUrl}dataType`]: { type: 'Property', value: "" },
                              [`${contextUrl}accuracy`]: { type: 'Property', value: templateProperties[key].accuracy },
                              [`${contextUrl}unit`]: { type: 'Property', value: templateProperties[key].unit ?? ""},
                              [`${contextUrl}functionTopic`]: { type: 'Property', value: templateProperties[key].functionTopic },
                              [`${contextUrl}customConfig`]: { type: 'Property', value: (templateProperties[key].customConfig === undefined || templateProperties[key].customConfig === "null" || templateProperties.customConfig === null) ? "" : templateProperties[key].customConfig},
                            };
                          }
                        }
                      }
                      
                      updatedData['@context'] = this.context;
                      const url = this.scorpioUrl + '/' + asset.id + '/attrs';
                      const response = await axios.post(url, updatedData, { headers });

                      // update asset cache data after asset update
                      // set pdt to true when updated.
                      updatedData.isPDT = true;
                      await this.pdtAssetCacheService.update(asset.id, updatedData);

                      // create company twin twin for dpp product
                      await axios.post(`${this.registryUrl}/auth/create-company-twin`,
                        {
                          owner_company_ifric_id: data.company_ifric_id,
                          manufacturer_ifric_id: data.company_ifric_id,
                          asset_ifric_id: asset.id,
                        },
                        {headers: ifricHeaders}
                      );
                      return { status: "success", message: `${asset.asset_serial_number} - ${response.statusText}`};
                    } catch (err) {
                      if (err instanceof HttpException) {
                        return { status: "error", message: `Error for Update Product ${asset.asset_serial_number} - ${err.getResponse()}` };
                      } else if (err.response) {
                        return { status: "error", message: `Error for Update Product ${asset.asset_serial_number} - ${err.response.data.title || err.response.data.message}` };
                      } else {
                        return { status: "error", message: `Error for Update Product ${asset.asset_serial_number} - ${err.message || err.response?.data?.message}` };
                      }
                    }
                  })
                );

                assetResponses.forEach(result => {
                  if (result.status === "fulfilled") {
                    if (result.value.status === "success") {
                      successCount++;
                    } else {
                      failureCount++;
                      logDetails.push(result.value?.message);
                    }
                  } else {
                    logDetails.push("Unknown error occurred");
                  }
                });
              } catch (err) {
                // In case of any errors, return an empty array for this batch
                return [];
              }
            })()
          );
        }

        // Wait for all batch operations to complete
        await Promise.allSettled(batchPromises);

        await this.logModel.findOneAndUpdate(
        { company_ifric_id: data.company_ifric_id, user_email: data.user_email, import_mode: "MO", crud_mode: "update", unique_identifier: data.product_name },
        {
          $set: {
            company_ifric_id: data.company_ifric_id,
            user_email: data.user_email,
            import_mode: data.import_mode,
            crud_mode: data.crud_mode,
            started_at: startTime,
            ended_at: new Date(),
            total_assets_passed: successCount,
            total_assets_failed: failureCount,
            unique_identifier: "bulk product update",
            log_details: failureCount > 0
              ? [`${data.product_name} Model Generated to PDT Successfully`, `${successCount} Products Generated to PDT Successfully. ${failureCount} Products Generated to PDT Failed`, ...logDetails]
              : [`${data.product_name} Model Generated to PDT Successfully`, `${successCount} Products Generated to PDT Successfully.`]
          }
        },
        { 
          new: true,
          _id: -1 
        }
      );
      }
      return {
        success: true,
        status: 204,
        message: "PDT Generated successfully"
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

  async deleteAssetById(id: string, company_ifric_id: string, user_email: string, import_mode: string, crud_mode: string, req: Request) {
    const startTime = new Date();
    let unique_identifier = "";
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };

      const url = this.scorpioUrl + '/' + id;
      let assetData = await axios.get(`${this.scorpioUrl}/${id}`,  {headers });
      assetData = assetData.data;
      const response = await axios.delete(url, { headers });

      // Delete assetId in company twin mongo
      await axios.delete(`${this.registryUrl}/auth/delete-company-twin/${id}`, {headers: registryHeaders});

      // Delete assetId in icid service
      await axios.delete(`${this.icidUrl}/asset/${id}`);

      // delete asset from asset cache after successfull deletion
      await this.pdtAssetCacheService.remove(id);

      // Delete asset in IFRIC Platform
      // const ifricPlatformUrl = this.ifricPlatformScorpioUrl + '/' + id;
      // await axios.delete(ifricPlatformUrl, { headers });

      const serialNumberKey = Object.keys(assetData).find(key => key.includes('asset_serial_number'));
      const unique_identifier = assetData[serialNumberKey].value;
      await this.logService.create({
        company_ifric_id,
        user_email,
        import_mode,
        crud_mode,
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 1,
        total_assets_failed: 0,
        unique_identifier,
        log_details: [`${assetData[serialNumberKey].value} Product Deleted Successfully`]
      });

      return {
        status: response.status,
        data: response.data
      }
    } catch (err) {
      const errorString = `Error for Product ${unique_identifier} Deletion`
      await this.logService.create({
        company_ifric_id,
        user_email,
        import_mode,
        crud_mode,
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: 0,
        total_assets_failed: 1,
        log_details: err instanceof HttpException ? [`${errorString} - ${err.getResponse()}`] : [`${errorString} - ${err.response?.data?.title || err.response?.data?.message || err.message}`]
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

  async deleteAssets(assetIds: string[], company_ifric_id: string, user_email: string, import_mode: string, crud_mode: string, req: Request) {
    const startTime = new Date();
    let logDetails: string[] = [], successCount = 0, failureCount = 0;
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };

      // Create an array of promises for processing all assets
      const batchSize = 50; 
      const batchPromises = [];

      for (let i = 0; i < assetIds.length; i += batchSize) {
        const batch = assetIds.slice(i, i + batchSize);

        batchPromises.push(
          (async () => {
            try {
              // Fetch asset details using Promise.allSettled
              const assetResponses = await Promise.allSettled(
                batch.map(async (assetId) => {
                  try {
                    const url = this.scorpioUrl + '/' + assetId;
                    await axios.delete(url, { headers });          
                    return { status: "success", message: `${assetId} - deleted successfully`};
                  } catch(err) {
                    if (err instanceof HttpException) {
                      const response = err.getResponse();
                      return { status: "error", message: `${assetId} - ${response}`};
                    } else if(err.response) {
                      return { status: "error", message: `${assetId} - ${err.response.data.title || err.response.data.message}`};
                    } else {
                      return { status: "error", message: `${assetId} - ${err.message || err.response.data.message}`};
                    }
                  }
                })
              );

              // Process batch results
              assetResponses.forEach(result => {
                if (result.status === "fulfilled") {
                  if(result.value.status === "success") {
                    successCount++;
                  } else {
                    failureCount++;
                    logDetails.push(result.value?.message);
                  }
                } else {
                  logDetails.push("Unknown error occurred");
                }
              });
            } catch (err) {
              // In case of any errors, return an empty array for this batch
              return []; 
            }
          })()
        );

        try {
          // Delete assetId in mongo
          await axios.delete(`${this.registryUrl}/auth/delete-bulk-company-twins`, {
            data: batch,
            headers: registryHeaders
          });
                      
          // Delete assetId in icid service
          // await axios.delete(`${this.icidUrl}/asset/bulk-delete`, {data: batch});
        } catch(err) {
          logDetails.push(err instanceof HttpException ? `Error for Permanent Bulk Delete Products - ${err.getResponse()}` : `Error for Permanent Bulk Delete Products - ${err.response?.data?.title || err.response?.data?.message || err.message}`)
          continue;
        }
      }

      // Wait for all batch operations to complete
      await Promise.allSettled(batchPromises);
      
      // delete assets in asset cache after successfull deletion
      await this.pdtAssetCacheService.removeSelectedAssets(assetIds);

      await this.logService.create({
        company_ifric_id,
        user_email,
        import_mode,
        crud_mode,
        started_at: startTime,
        ended_at: new Date(),
        total_assets_passed: successCount,
        total_assets_failed: failureCount,
        unique_identifier: "bulk products",
        log_details: failureCount > 0 ? [`${successCount} Products Deleted Successfully. ${failureCount} Products Deletion Failed`, ...logDetails] : [`${successCount} Products Deleted Successfully.`]
      });

      if(import_mode === 'Batch') {
        return {
          status: 204, 
          logDetails,
          successCount,
          failureCount
        }
      }
      return {
        status: 204,
        data: "Bulk assets deleted successfully"
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async deleteAndRecreateAsset(templateId: string, data: any, req: Request) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };

      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };

      if (data.assetId) {
        const url = this.scorpioUrl + '/' + data.assetId;
        // delete asset in scorpio and company asset
        await axios.delete(url, { headers });
        await axios.delete(`${this.registryUrl}/auth/delete-company-asset/${data.assetId}`, {headers: registryHeaders});
        
        // Pass templateId as the first argument to setAssetData
        const recreatedAsset = await this.setAssetData(templateId, data, req);
        return recreatedAsset;
      }
    } catch (err) {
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
