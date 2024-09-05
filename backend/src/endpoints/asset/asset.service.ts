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

import { Injectable, NotFoundException } from '@nestjs/common';
import { TemplateDescriptionDto } from '../templates/dto/templateDescription.dto';
import { TemplatesService } from '../templates/templates.service';
import axios from 'axios';
import * as moment from 'moment';
@Injectable()
export class AssetService {
  constructor(private readonly templatesService: TemplatesService) { }
  private readonly scorpioUrl = process.env.SCORPIO_URL;
  private readonly icidUrl = process.env.ICID_SERVICE_BACKEND_URL;
  private readonly assetCode = process.env.ASSETS_DEFAULT_CODE;
  private readonly context = process.env.CONTEXT;
  private readonly registryUrl = process.env.IFRIC_REGISTRY_BACKEND_URL;
  private readonly ifricPlatformScorpioUrl = process.env.IFRIC_PLATFORM_SCORPIO_URL;

  async getAssetData() {
    try {
      const assetData = [];
      const templates = await this.templatesService.getTemplates();
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      for (let i = 0; i < templates.length; i++) {
        let template = templates[i];
        let id = Buffer.from(template.id, 'base64').toString('utf-8');
        const url = this.scorpioUrl + '?type=' + id;
        const response = await axios.get(url, { headers });
        if (response.data.length > 0) {
          assetData.push(...response.data);
        }
      }
      
      if(assetData.length > 0) {
        
        assetData.sort((a, b) => {
          const aKey = Object.keys(a).find(key => key.includes("creation_date"));
          const bKey = Object.keys(b).find(key => key.includes("creation_date"));
          const format = 'DD.MM.YYYY HH:mm:ss';
          const dateA = moment(a[aKey]?.value, format);
          const dateB = moment(b[bKey]?.value, format);
          if (dateA.isBefore(dateB)) {
            return 1; 
          } else if (dateA.isAfter(dateB)) {
            return -1; 
          } else {
            return 0; 
          }
        });
      }
      
      return assetData;
    } catch (err) {
      throw new NotFoundException(`Failed to fetch repository data: ${err.message}`);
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
        throw new NotFoundException('asset not found');
      }
    } catch (err) {
      throw new NotFoundException(`Failed to fetch repository data: ${err.message}`);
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
        throw new NotFoundException('asset not found');
      }
    } catch (err) {
      throw new NotFoundException(`Failed to fetch repository data: ${err.message}`);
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
        throw new NotFoundException('asset not found');
      }
    } catch (err) {
      throw new NotFoundException(`Failed to fetch repository data: ${err.message}`);
    }
  }

  async getFilteredData(id: string) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const dppAssetIds = await axios.get(`${this.registryUrl}/auth/get-company-assets/${id}`);
      
      const dppTwinAssetIds = await axios.get(`${this.registryUrl}/auth/get-company-twin/${id}`);
      
      const filteredIds = dppAssetIds.data.map(assetData => {
        let check = true;
        dppTwinAssetIds.data.forEach(twinData => {
          if(assetData.asset_ifric_id == twinData.asset_ifric_id) {
            check = false;
          }
        })
        if(check){
          return assetData.asset_ifric_id;
        }
      });

      const result = [];
      for(let i = 0; i < filteredIds.length; i++) {
        try {
          const response = await axios.get(`${this.ifricPlatformScorpioUrl}/${filteredIds[i]}`, { headers });
          result.push(response.data);
        } catch(err) {
          continue;
        }
      }
      return result;
    } catch(err) {
      throw new NotFoundException(`Failed to fetch repository data: ${err.message}`);
    }
  }

  async setAssetData(id: string, data: TemplateDescriptionDto) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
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
          templateData = await this.templatesService.getTemplateById(id);
        } else {
          let assetCodeArr = this.assetCode.split('-');
        
          try {
            let ifricResponse = await axios.post(`${this.icidUrl}/asset`, {
              dataspace_code: assetCodeArr[0],
              region_code: assetCodeArr[1],
              object_type_code: assetCodeArr[2],
              object_sub_type_code: assetCodeArr[3],
              machine_serial_number: data.properties["asset_serial_number"]
            }, {
              headers: {
                'Content-Type': 'application/json'
              }
            });

            if (ifricResponse.data.status !== '201' && ifricResponse.data.status !== 201) {
              return {
                "success": false,
                "status": ifricResponse.data.status,
                "message": ifricResponse.data.message || "Failed to generate asset ID"
              };
            }
            
            result = {
              "@context": this.context,
              "id": ifricResponse.data.urn_id,
              "type": data.type
            };

            templateData = await this.templatesService.getTemplateById(id);
            
            if (!templateData || templateData.length === 0) {
              return {
                "success": false,
                "status": 404,
                "message": "Template not found"
              };
            }

          } catch (error) {
            return {
              "success": false,
              "status": error.response?.status || 500,
              "message": error.message || "An error occurred while processing the request"
            };
          }
        }

        let statusCount = -1, totalCount = -2, statusKey = '';
        const templateProperties = templateData[0].properties;
        for(let key in templateProperties) {
          if(data.properties[key]) {
            if (templateProperties[key].segment == "component") {
              let obj = {
                type: "Relationship",
                object: data.properties[key],
                segment: { type: 'Property', value: templateProperties[key].segment },
                model: { type: 'Property', value: templateProperties[key].model },
                class: { type: 'Property', value: templateProperties[key].class },
                owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                relationship_type: { type: 'Property', value: templateProperties[key].owner_ref }
              }
              result[key] = obj;
              continue;
            } else {
              if(key.includes('template')){
                result[key] = {
                  type: "Property",
                  value: templateProperties[key]['default'],
                  segment: { type: 'Property', value: templateProperties[key].segment },
                  model: { type: 'Property', value: templateProperties[key].model },
                  unit: templateProperties[key].unit,
                  owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                };
              } else {
                result[key] = {
                  type: "Property",
                  value: data.properties[key],
                  segment: { type: 'Property', value: templateProperties[key].segment },
                  model: { type: 'Property', value: templateProperties[key].model },
                  unit: templateProperties[key].unit,
                  owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                };
              }
              statusCount++;
              totalCount++;
            }
          } else {
            if (templateProperties[key].segment == "component") {
              let obj = {
                type: "Relationship",
                object: "",
                segment: { type: 'Property', value: templateProperties[key].segment },
                model: { type: 'Property', value: templateProperties[key].model },
                class: { type: 'Property', value: templateProperties[key].class },
                owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                relationship_type: { type: 'Property', value: templateProperties[key].owner_ref }
              }
              result[key] = obj;
              continue;
            } else {
              let emptyValue;
              if(templateProperties[key].type == 'number'){
                emptyValue = 0;
              } else if (templateProperties[key].type == 'object'){
                emptyValue = 'NULL';
              } else if (templateProperties[key].type == 'array'){
                emptyValue = ['NULL'];
              } else {
                emptyValue = 'NULL';
              }
              if(key.includes('template')){
                result[key] = {
                  type: "Property",
                  value: templateProperties[key]['default'],
                  segment: { type: 'Property', value: templateProperties[key].segment },
                  model: { type: 'Property', value: templateProperties[key].model },
                  unit: templateProperties[key].unit,
                  owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                };
              } else if(key.includes('asset_status')) {
                statusKey = key;
              } else {
                result[key] = {
                  type: "Property",
                  value: emptyValue,
                  segment: { type: 'Property', value: templateProperties[key].segment },
                  model: { type: 'Property', value: templateProperties[key].model },
                  unit: templateProperties[key].unit,
                  owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                };
              }
              totalCount++;
            }
          }
        }
      
        let statusValue: string;
        if(statusCount === totalCount) {
          statusValue = "complete";
        } else {
          statusValue = "incomplete";
        }
        result[statusKey] = {
          type: "Property",
          value: statusValue,
          segment: { type: 'Property', value: templateProperties[statusKey].segment },
          model: {type: 'Property', value: templateProperties[statusKey].model },
        };

        const scorpioResponse = await axios.post(this.scorpioUrl, result, { headers });
        if (scorpioResponse.status == 201) {
          // Create Asset in IFRIC Platform
          await axios.post(this.ifricPlatformScorpioUrl, result, { headers });

          let registryResponse = await axios.post(`${this.registryUrl}/auth/company-asset`, 
            {
              company_ifric_id: data.company_ifric_id,
              asset_ifric_id: result.id
            },
          );
        
          if (!registryResponse.data.success) {
            return registryResponse.data;
          }
        }

        return {
          id: result.id,
          status: scorpioResponse.status,
          statusText: scorpioResponse.statusText,
          data: scorpioResponse.data
        };
      } else {
        return {
          "success": false,
          "status": 409,
          "message": "Product Name Already Exists"
        };
      }
      
    } catch (err) {
      throw err;
    }
  }

  async createAssetInDpp(data: string[]) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      for(let i = 0; i < data.length; i++) {
        const response = await axios.get(`${this.ifricPlatformScorpioUrl}/${data[i]}`);
        await axios.post(this.scorpioUrl, response.data, { headers });
      }
      return {
        status: 201,
        message: "Assets Created Successfully"
      }
    } catch(err) {
      throw err;
    }
  }

  async updateAssetById(id: string, data) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        Accept: 'application/ld+json',
      };
      let flag = true;
      const productKey = Object.keys(data.updatedData).find(key => key.includes("product_name"));
      if(productKey) {
        let productName = data.updatedData[productKey];
        let checkUrl = `${this.scorpioUrl}?type=${data.updatedData.type}&q=${productKey}==%22${productName}%22`;
        let assetData = await axios.get(checkUrl, { headers });

        if(assetData.data.length) {
          flag = false;
        }
      }
      if(flag) {
        let updatedData = {};
        let assetData = await this.getAssetDataById(id);
        Object.keys(data.updatedData).forEach(key => {
          const actualKey = Object.keys(assetData).find(assetDataKey => assetDataKey.includes(key));
          if(actualKey !== undefined) {
            updatedData[actualKey] = { ...assetData[actualKey], value: data.updatedData[key] };
          }
        });
        updatedData['@context'] = this.context;
        const url = this.scorpioUrl + '/' + id + '/attrs';
        const response = await axios.post(url, updatedData, { headers });

        // Update asset in IFRIC Platform
        const ifricPlatformUrl = this.ifricPlatformScorpioUrl + '/' + id + '/attrs';
        await axios.post(ifricPlatformUrl, updatedData, { headers });

        return {
          status: response.status,
          data: response.data
        }
      } else {
        return {
          "success": false,
          "status": 409,
          "message": "Product Name Already Exists"
        }
      }
    } catch (err) {
      throw err;
    }
  }
  
  async deleteAssetById(id: string, companyIfricId: string) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };
      const url = this.scorpioUrl + '/' + id;
      const response = await axios.delete(url, { headers });

      // Delete assetId in mongo
      await axios.delete(`${this.registryUrl}/delete-company-asset/${id}`);

      // Delete asset in IFRIC Platform
      const ifricPlatformUrl = this.ifricPlatformScorpioUrl + '/' + id;
      await axios.delete(ifricPlatformUrl, { headers });
      
      return {
        status: response.status,
        data: response.data
      }
    } catch (err) {
      throw err;
    }

  }

  async deleteAndRecreateAsset(templateId: string, data: any) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };

      if (data.assetId) {
        await this.deleteAssetById(data.assetId, data.company_ifric_id);
        // Pass templateId as the first argument to setAssetData
        const recreatedAsset = await this.setAssetData(templateId, data);
        return recreatedAsset;
      }
    } catch (err) {
      console.error("Error in deleteAndRecreateAsset:", err.message, err.stack);
      throw new Error(`Failed to delete and recreate asset: ${err.message}`);
    }
  }
}
