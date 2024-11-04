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

import { Injectable, NotFoundException, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';
import * as moment from 'moment';
import { TemplateDescriptionDto } from '../mongodb-templates/templateDescription.dto';
import { MongodbTemplatesService } from '../mongodb-templates/mongodb-templates.service';
import { Request } from 'express';
import { getCountryCode, countries } from 'countries-list';
@Injectable()
export class AssetService {
  constructor(private readonly mongoTemplatesService: MongodbTemplatesService) { }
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
        return {
          status: 404,
          message: 'No company found with the provided ID'
        };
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
      throw new NotFoundException(`Failed to fetch repository data: ${err.message}`);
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
            if (err.response && err.response.statusCode === 404) {
              continue;
            } else {
              throw new NotFoundException(`Failed to fetch asset data: ${err.message}`);
            }
          }
        }
      }
      return assetData;
    } catch (err) {
      if(err.response.status == 401) {
        throw new UnauthorizedException();
      }
      throw new NotFoundException(`Failed to fetch asset data: ${err.message}`);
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
      if(err.response.status == 401) {
        throw new UnauthorizedException();
      }
      throw new NotFoundException(`Failed to fetch asset data by id: ${err.message}`);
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
      throw new NotFoundException(`Failed to fetch key values by id: ${err.message}`);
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
      throw new NotFoundException(`Failed to fetch asset data by type: ${err.message}`);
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
      if(err.response.status == 401) {
        throw new UnauthorizedException();
      }
      throw new NotFoundException(`Failed to fetch filtered data: ${err.message}`);
    }
  }

  async setAssetData(id: string, data: TemplateDescriptionDto, req: Request) {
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
            }

          } catch (error) {
            return {
              "success": false,
              "status": error.response?.status || 500,
              "message": error.message || "An error occurred while processing the request"
            };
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
          return {
            "success": false,
            "status": 404,
            "message": "Template not found"
          };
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
              if (key.includes('template')) {
                result[key] = {
                  type: "Property",
                  value: templateProperties[key]['default'],
                  segment: { type: 'Property', value: templateProperties[key].segment },
                  readOnly: { type: 'Property', value: templateProperties[key].readOnly },
                  model: { type: 'Property', value: templateProperties[key].model },
                  owner_ref: { type: 'Property', value: templateProperties[key].owner_ref },
                };
              } else {
                if (key.includes('asset_status')) {
                  statusKey = key;
                }
                if (templateProperties[key].unit !== undefined) {
                  result[key] = {
                    type: "Property",
                    value: data.properties[key],
                    segment: { type: 'Property', value: templateProperties[key].segment },
                    model: { type: 'Property', value: templateProperties[key].model },
                    unit: { type: 'Property', value: templateProperties[key].unit },
                    owner_ref: { type: 'Property', value: templateProperties[key].owner_ref }
                  };
                }
                else {
                  result[key] = {
                    type: "Property",
                    value: data.properties[key],
                    segment: { type: 'Property', value: templateProperties[key].segment },
                    model: { type: 'Property', value: templateProperties[key].model },
                    owner_ref: { type: 'Property', value: templateProperties[key].owner_ref }
                  };
                }
                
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

        delete result.required;
        result = JSON.stringify(result);
        const scorpioResponse = await axios.post(this.scorpioUrl, result, { headers });
        result = JSON.parse(result);
        if (scorpioResponse.status == 201) {
          let registryResponse = await axios.post(`${this.registryUrl}/auth/create-company-twin`,
            {
              owner_company_ifric_id: data.company_ifric_id,
              manufacturer_ifric_id: data.company_ifric_id,
              asset_ifric_id:  result.id,
            },
            {headers: registryHeaders}
          );
          if (!registryResponse.data.success) {
            return registryResponse.data;
          }
          await axios.post(this.ifricPlatformScorpioUrl, result, { headers });
        }
        return {
          id: result.id,
          result: result,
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
      if(err.response.status == 401) {
        throw new UnauthorizedException();
      }
      throw new InternalServerErrorException(`Failed to create asset: ${err.message}`);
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
              let registryResponse = await axios.post(`${this.registryUrl}/auth/create-company-twin`,
                {
                  owner_company_ifric_id: company_ifric_id,
                  manufacturer_ifric_id: company_ifric_id,
                  asset_ifric_id: data[i],
                },
                {headers: registryHeaders}
              );

              console.log("ComoanyTwin:", registryResponse);
              if (!registryResponse.data) {
                console.log("Failed company twin mapping:", i);
                throw new Error(`Failed company twin mapping ${i}`);
              }
            }
          } catch (error) {
            console.log("IFX post scorpio:", error);
          }
        }
      }
      
      return {
        status: 201,
        message: "Assets Created Successfully"
      }
    } catch (err) {
      if(err.response.status == 401) {
        throw new UnauthorizedException();
      }
      throw new InternalServerErrorException(`Failed to create asset in PDT: ${err.message}`);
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
      if (productKey) {
        let productName = data.updatedData[productKey];
        let checkUrl = `${this.scorpioUrl}?type=${data.updatedData.type}&q=${productKey}==%22${productName}%22`;
        let assetData = await axios.get(checkUrl, { headers });

        if (assetData.data.length) {
          flag = false;
        }
      }
      if (flag) {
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

        // Update asset in IFRIC Platform
        // const ifricPlatformUrl = this.ifricPlatformScorpioUrl + '/' + id + '/attrs';
        // await axios.post(ifricPlatformUrl, updatedData, { headers });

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
      throw new InternalServerErrorException(`Failed to update asset by id: ${err.message}`);
    }
  }

  async deleteAssetById(id: string, companyIfricId: string, req: Request) {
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
      const response = await axios.delete(url, { headers });

      // Delete assetId in company twin mongo
      await axios.delete(`${this.registryUrl}/auth/delete-company-twin/${id}`, {headers: registryHeaders});

      // Delete asset in IFRIC Platform
      // const ifricPlatformUrl = this.ifricPlatformScorpioUrl + '/' + id;
      // await axios.delete(ifricPlatformUrl, { headers });

      return {
        status: response.status,
        data: response.data
      }
    } catch (err) {
      if(err.response.status == 401) {
        throw new UnauthorizedException();
      }
      throw new InternalServerErrorException(`Failed to delete asset by id: ${err.message}`);
    }

  }

  async deleteAndRecreateAsset(templateId: string, data: any, req: Request) {
    try {
      const headers = {
        'Content-Type': 'application/ld+json',
        'Accept': 'application/ld+json'
      };

      if (data.assetId) {
        await this.deleteAssetById(data.assetId, data.company_ifric_id, req);
        // Pass templateId as the first argument to setAssetData
        const recreatedAsset = await this.setAssetData(templateId, data, req);
        return recreatedAsset;
      }
    } catch (err) {
      if(err.response.status == 401) {
        throw new UnauthorizedException();
      }
      throw new InternalServerErrorException(`Failed to delete and recreate asset: ${err.message}`);
    }
  }
}
