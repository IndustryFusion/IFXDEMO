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
import { FileService } from '../file/file.service';
import { PdtModelService } from '../pdt-model/pdt-model.service';

@Injectable()
export class AssetService {
  constructor(
    private readonly mongoTemplatesService: MongodbTemplatesService,
    private readonly pdtAssetCacheService: PdtAssetCacheService,
    private readonly logService: LogService,
    private readonly fileService: FileService,
    @Inject(forwardRef(() => PdtModelService)) 
    private readonly pdtModelService: PdtModelService,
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
      const assetData = [];
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const assetIds = await axios.get(`${this.registryUrl}/auth/get-company-twin/${company_ifric_id}`, { headers: registryHeaders });
      if (assetIds.data.length > 0) {
        for (let i = assetIds.data.length - 1; i >= 0; i--) {
          let assetId = assetIds.data[i].asset_ifric_id;
          try {
            const response = await this.getAssetDataById(assetId);
            if (Object.keys(response).length > 0) {
              assetData.push(response);
            }
          } catch (err) {
            if (err.status === 404) {
              continue;
            } else if (err.response) {
              throw new HttpException(err.response.data.title || err.response.data.message, err.response.status);
            } else {
              throw new HttpException(err.message, HttpStatus.NOT_FOUND);
            }
          }
        }
      }
      return assetData;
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

  async getAssetDataById(id: string) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const url = this.scorpioUrl + '/' + id;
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
              const response = await this.getAssetDataById(asset.asset_ifric_id);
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

        // check the base and addon storage remanining before creating asset.
        const arrayLinks: string[] = Object.values(data.properties)
          .flatMap(value => {
            if (Array.isArray(value)) {
              return value.filter(item => typeof item === 'string' && item.startsWith('https://iff-dev.s3-eu-central-1.ionoscloud.com'));
            } else if (typeof value === 'string' && value.startsWith('https://iff-dev.s3-eu-central-1.ionoscloud.com')) {
              return [value];
            }
            return [];
          });

        if(arrayLinks.length) {
          await this.fileService.checkStorage(data.company_ifric_id, arrayLinks, req)
        }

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

        let statusCount = -1, totalCount = -2, statusKey = '';
        const templateProperties = templateData.properties;
        for (let key in templateProperties) {
          if (data.properties[key]) {
            if (templateProperties[key].segment==="component") {
              let obj = {
                type: "Relationship",
                object: data.properties[key],
                segment: { type: 'Property', value: templateProperties[key].segment },
                model: { type: 'Property', value: templateProperties[key].model },
                class: { type: 'Property', value: templateProperties[key].class },
                owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                relationship_type: { type: 'Property', value: templateProperties[key].relationship_type }
              }
              result[key] = obj;
              continue;
            } else {
              result[key] = {
                type: "Property",
                segment: { type: 'Property', value: templateProperties[key].segment },
                model: { type: 'Property', value: templateProperties[key].model },
                owner_ref: { type: 'Property', value: templateProperties[key].owner_ref }
              };

              if (key.includes('template')) {
                result[key].value = templateProperties[key]['default'];
              } else if(templateProperties[key].translation) {
                const translationData = [];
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
                result[key].translation = {type: 'Property', value: translationData}
              } else {
                result[key].value = data.properties[key];
              }
              
              if (key.includes('asset_status')) {
                statusKey = key;
              }

              if (templateProperties[key].unit !== undefined) {
                result[key].unit = { type: 'Property', value: templateProperties[key].unit };
              }

              statusCount++;
              totalCount++;
            }
          } else {
            if (templateProperties[key].segment==="component") {
              let obj = {
                type: "Relationship",
                object: "",
                segment: { type: 'Property', value: templateProperties[key].segment },
                model: { type: 'Property', value: templateProperties[key].model },
                class: { type: 'Property', value: templateProperties[key].class },
                owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                relationship_type: { type: 'Property', value: templateProperties[key].relationship_type }
              }
              result[key] = obj;
              continue;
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
              } else if (templateProperties[key].segment==="realtime") {
                if (templateProperties[key].unit !== undefined) {
                  result[key] = {
                    type: "Property",
                    value: 222,
                    segment: { type: 'Property', value: templateProperties[key].segment },
                    model: { type: 'Property', value: templateProperties[key].model },
                    unit: { type: 'Property', value: templateProperties[key].unit },
                    owner_ref: { type: 'Property', value: templateProperties[key].owner_ref }
                  };
                }
                else {
                  result[key] = {
                    type: "Property",
                    value: 222,
                    segment: { type: 'Property', value: templateProperties[key].segment },
                    model: { type: 'Property', value: templateProperties[key].model },
                    owner_ref: { type: 'Property', value: templateProperties[key].owner_ref }
                  };
                }
                
              } else if (key.includes('asset_status')) {
                statusKey = key;
              }
              else {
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
              totalCount++;
            }
          }
        }

        let statusValue: string;
        if (statusCount === totalCount) {
          statusValue = "complete";
        } else {
          statusValue = "incomplete";
        }
        result[statusKey] = {
          type: "Property",
          value: statusValue,
          segment: { type: 'Property', value: templateProperties[statusKey].segment },
          model: { type: 'Property', value: templateProperties[statusKey].model },
        };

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

            // update the addon storage for uploaded files after asset creation
            if(arrayLinks.length) {
              await this.fileService.updateStorageLimit(data.company_ifric_id, arrayLinks, req);
            }

            // update asset count in model object 
            await this.pdtModelService.updatePdtAssetCount(result['product_name'].value, 1, "add");

            // add newly created asset in asset cache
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
            result: result,
            status: scorpioResponse.status,
            statusText: scorpioResponse.statusText,
            data: scorpioResponse.data
          };
        } catch(err) {
          // delete unique urn id is created in icid service if scorpio fails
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

  async updateAssetById(id: string, data, req: Request) {
    const startTime = new Date();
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

        // check the base and addon storage remanining before updating asset. 
        const arrayLinks: string[] | [] = Object.values(data.updatedData)
        .flatMap(value => {
          if (Array.isArray(value)) {
            return value.filter(item => typeof item === 'string' && item.startsWith('https://iff-dev.s3-eu-central-1.ionoscloud.com'));
          } else if (typeof value === 'string' && value.startsWith('https://iff-dev.s3-eu-central-1.ionoscloud.com')) {
            return [value];
          }
          return [];
        });

        if(arrayLinks.length) {
          await this.fileService.checkStorage(data.company_ifric_id, arrayLinks, req)
        }

        let updatedData = {};
        let assetData = await this.getAssetDataById(id);
        Object.keys(data.updatedData).forEach(key => {
          const actualKey = Object.keys(assetData).find(assetDataKey => assetDataKey.includes(key));
          if (actualKey !== undefined) {
            updatedData[actualKey] = { ...assetData[actualKey], value: data.updatedData[key] };
          }
        });
        updatedData['@context'] = this.context;
        const url = this.scorpioUrl + '/' + id + '/attrs';
        const response = await axios.post(url, updatedData, { headers });

        // update the addon storage for uploaded files
        if(arrayLinks.length) {
          await this.fileService.updateStorageLimit(data.company_ifric_id, arrayLinks, req);
        }

        // update asset cache data after asset update
        await this.pdtAssetCacheService.update(id, updatedData);

        // Update asset in IFRIC Platform
        // const ifricPlatformUrl = this.ifricPlatformScorpioUrl + '/' + id + '/attrs';
        // await axios.post(ifricPlatformUrl, updatedData, { headers });

        const serialNumberKey = Object.keys(assetData).find(key => key.includes('asset_serial_number'));
        const unique_identifier = assetData[serialNumberKey].value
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

        return {
          status: response.status,
          data: response.data
        }
      } else {
        throw new HttpException("Product Name Already Exists", HttpStatus.CONFLICT);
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

  async deleteAssetById(id: string, company_ifric_id: string, user_email: string, import_mode: string, crud_mode: string, req: Request) {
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
