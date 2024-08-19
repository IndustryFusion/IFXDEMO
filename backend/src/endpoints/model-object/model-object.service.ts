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

import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  ModelObject,
  ModelObjectDocument,
} from '../schemas/model-object.schema';
import { ModelObjectDto } from './dto/model-object.dto';
import { TemplatesService } from '../templates/templates.service';
import { TemplateDescriptionDto } from '../templates/dto/templateDescription.dto';
import { AssetService } from '../asset/asset.service';

@Injectable()
export class ModelObjectService {
  constructor(
    private readonly templatesService: TemplatesService,
    private readonly assetService: AssetService,
    @InjectModel(ModelObject.name)
    private modelObjectModel: Model<ModelObjectDocument>
  ) {}

  async create(data: ModelObjectDto): Promise<ModelObject> {
    try {
      const createdModelObject = new this.modelObjectModel(data);
      return await createdModelObject.save();
    } catch (error) {
      throw new InternalServerErrorException('Failed to create ModelObject');
    }
  }

  async createModel(data) {
    try {
      let modelObjectArr = [], assetDataArr = [];
      let osdData = {
        "ResponseState": {
          "Version": "1.0",
          "Status": "SUCCESS"
        },
        "ProductInformation": {
          "Article": {
            "ArticleDescriptionFull": "",
            "ArticleDescriptionShort": "Relinggriffe Edelstahl matt",
            "ArticleName": "Relinggriffe Edelstahl matt B/T/ø 114/32",
            "ArticleNumber": "41.155.08",
            "ArticleStatus": "SUCCESS",
            "ArticleType": "NORMAL",
            "ArticleAvailabilityStatusColor": "#339C76",
            "ArticleAvailabilityStatusMessage": "Ab Lager verfügbar",
            "ArticleAvailableQuantity": 1.0,
            "ArticleQuantity": 1.0,
            "ArticleQuantityUnit": "ST",
            "ArticleQuantityUnitIso": "PCE",
            "ArticleQuantityUnitIsoName": "Stück",
            "ArticlePositionNumber": 1,
            "ArticleMinQuantity": 1.0,
            "ArticlePrice": 4.86,
            "ArticlePriceUnit": 1
          },
          "TechnicalDetails": null,
          "Currency": "EUR",
          "Documents": [
            {
              "DocumentName": "",
              "DocumentExtension": "",
              "DocumentHyperLink": "Beispiel Domain ",
              "DocumentType": ""
            },
            {
              "DocumentName": "Griff",
              "DocumentExtension": "jpg",
              "DocumentHyperLink": " http://Beispiel.de/Griff.jpg",
              "DocumentType": "image"
            }
          ],
          "TotalPrice": 2.95,
          "ReferencedArticles": null,
          "PriceListArticles": null
        }
      }
      
      let monitorData = {
        "order_id": "123456",
        "customer": {
          "customer_id": "78910",
          "name": "ABC Corporation",
          "contact_details": {
            "email": "contact@abccorp.com",
            "phone": "+1-234-567-8901"
          },
          "shipping_address": {
            "street": "1234 Elm Street",
            "city": "Metropolis",
            "state": "NY",
            "postal_code": "12345",
            "country": "USA"
          }
        },
        "order_date": "2024-07-16T14:48:00Z",
        "status": "Confirmed",
        "products": [
          {
            "product_id": "1001",
            "name": "Industry ddgs",
            "description": "A high-quality widget",
            "quantity": 10,
            "unit_price": 25.50,
            "total_price": 255.00,
            "serial_number": "kdjhds7637dd63h9d",
            "manufacturing_date": "2024-06-01T00:00:00Z",
            "expiry_date": "2026-06-01T00:00:00Z",
            "batch_number": "BATCH1001"
          },
          {
            "product_id": "1002",
            "name": "Industry Fddsd",
            "description": "An advanced gadget",
            "quantity": 5,
            "unit_price": 50.00,
            "total_price": 250.00,
            "serial_number": "jhdssssdsdsytwywjhd",
            "manufacturing_date": "2024-05-15T00:00:00Z",
            "expiry_date": "2027-05-15T00:00:00Z",
            "batch_number": "BATCH1002"
          }
        ],
        "total_order_value": 505.00,
        "currency": "USD",
        "payment_details": {
          "payment_method": "Credit Card",
          "payment_status": "Paid",
          "transaction_id": "TXN789012345"
        },
        "shipment_details": {
          "shipment_id": "SHIP12345",
          "carrier": "FastShip",
          "tracking_number": "TRACK78901234",
          "estimated_delivery_date": "2024-07-20T00:00:00Z"
        },
        "notes": "Please ensure the products are well-packaged."
      }

      // Fetch ERP Template
      let erpTemplate = await this.templatesService.getErpTemplate(data.erp_name);

      // Fetch Common Template
      let commonTemplate: TemplateDescriptionDto[] = await this.templatesService.getTemplateByName('common');
      
      // Get Desired ERP Data
      const actualErpData = data.erp_name.includes('monitor') ? monitorData : osdData;
      const properties = commonTemplate[0].properties;
      const erpFields = erpTemplate.fields;
      
      let modelObject = {
        type: commonTemplate[0].type,
        company_id: data.company_ifric_id,
        properties: {}
      }, assetObject = {
        type: commonTemplate[0].type,
        properties: {}
      }, defaultAssetObject = {
        type: commonTemplate[0].type,
        properties: {}
      };

      // Function to fetch data from object and check if value is object and call recursively
      const recursiveFunc = async (erpData, templateData) => {
        for(let subKey in erpData) {
          if(typeof erpData[subKey] == 'object') {
            await recursiveFunc(erpData[subKey], templateData);
          }
          if(templateData[subKey] == 'product_name') {
            const checkModel = await this.modelObjectModel.find({product_name: erpData[subKey]});
            if(checkModel.length > 0) {
              // need to return
            }
            if(properties[templateData[subKey]].model) {
              modelObject['product_name'] = erpData[subKey];
            }
            assetObject.properties['product_name'] = erpData[subKey]
          } else if(subKey == 'Documents') {
            await documentFunc(erpData[subKey], erpTemplate.fields['Documents']);
          }else {
            if(subKey in templateData){
              if(properties[templateData[subKey]].model) {
                modelObject.properties[templateData[subKey]] = erpData[subKey];
              }
              assetObject.properties[templateData[subKey]] = erpData[subKey];
            }
          }
        }
        return;
      }

      // Function to get Document data
      const documentFunc = async (erpData, templateData) => {
        if(Array.isArray(erpData)){
          for(let i = 0; i < erpData.length; i++) {
            let type = erpData[i].DocumentType;
            for(let j = 0; j < templateData.length; j++) {
              if(type == templateData[j].DocumentType) {
                if(properties[templateData[j].DocumentHyperLink].model) {
                  modelObject.properties[templateData[j].DocumentHyperLink] = erpData[i].DocumentHyperLink;
                }
                assetObject.properties[templateData[j].DocumentHyperLink] = erpData[i].DocumentHyperLink;
              }
            }
          }
        } else {
          let type = erpData.DocumentType;
          for(let j = 0; j < templateData.length; j++) {
            if(type == templateData[j].DocumentType) {
              if(properties[templateData[j].DocumentHyperLink].model) {
                modelObject.properties[templateData[j].DocumentHyperLink] = erpData.DocumentHyperLink;
              }
              assetObject.properties[templateData[j].DocumentHyperLink] = erpData.DocumentHyperLink;
            }
          }
        }
      }

      for(let key in actualErpData) {
        for(let tempKey in erpFields) {
          if(key == tempKey && key == 'Documents') {
            await documentFunc(actualErpData[key], erpFields[tempKey]);
          } else if(key == tempKey) {
            if(Array.isArray(actualErpData[key])) {
              let modelArr = [], assetArr = [], modelData = {}, assetData = {}, check = false;
              if('product_name' in modelObject) {
                check = true;
                if(Object.keys(modelObject.properties).length > 0 || (Object.keys(assetObject.properties).length !== Object.keys(defaultAssetObject.properties).length)) {
                  modelData = { ...modelObject };
                  assetData = { ...assetObject };
                }
              }
              for(let i = 0; i < actualErpData[key].length; i++) {
                await recursiveFunc(actualErpData[key][i], erpFields[tempKey]);

                // Array after array
                if(modelObjectArr.length > 0 || assetDataArr.length > 0) {
                  modelObjectArr.forEach(data => {
                    data = {...data, ...modelObject}
                  })
                  assetDataArr.forEach(data => {
                    data = {...data, ...assetObject}
                  })
                } else if(!check) {
                  modelArr.push({ ...modelObject, ...modelData });
                  assetArr.push({ ...assetObject, ...assetData });
                  modelObject.properties = {};
                  assetObject = { ...defaultAssetObject }; 
                }
              }
              if(modelArr.length > 0 || assetArr.length > 0) {
                modelObjectArr = [ ...modelObjectArr, ...modelArr ];
                assetDataArr = [ ...assetDataArr, ...assetArr ];
              }
            } else if(typeof actualErpData[key] == 'object'){
              await recursiveFunc(actualErpData[key], erpFields[tempKey]);

              // Object after array
              if(modelObjectArr.length > 0 || assetDataArr.length > 0) {
                modelObjectArr.forEach(data => {
                  data = {...data, ...modelObject};
                })
                assetDataArr.forEach(data => {
                  data = {...data, ...assetObject};
                })
              }
            } else {
              if(erpFields[tempKey] == 'product_name') {
                const checkModel = await this.modelObjectModel.find({product_name: actualErpData[key]});
                if(checkModel.length > 0) {
                  // need to return
                }
                if(properties[erpFields[tempKey]].model) {
                  modelObject['product_name'] = actualErpData[key];
                }
                assetObject.properties['product_name'] = actualErpData[key];
              } else {
                if(properties[erpFields[tempKey]].model) {
                  modelObject.properties[erpFields[tempKey]] = actualErpData[key];
                }
                assetObject.properties[erpFields[tempKey]] = actualErpData[key];

                if(modelObjectArr.length > 0 || assetDataArr.length > 0) {
                  modelObjectArr.forEach(data => {
                    data = { ...data, ...modelObject}
                  })
                  assetDataArr.forEach(data => {
                    data = {...data, ...assetObject}
                  })
                }
              }
            }
          }
        }
      }

      if(modelObjectArr.length > 0 || assetDataArr.length > 0) {
        console.log('model object arr ',modelObjectArr);
        console.log('asset data arr ',assetDataArr);
        for(let i = 0; i < assetDataArr.length; i++) {
          if('product_name' in assetDataArr[i].properties) {
            let assetWithCompanyId = { ...assetDataArr[i] };
            if (data.company_ifric_id) {
              assetWithCompanyId.company_ifric_id = data.company_ifric_id;
            }
          const response = await this.assetService.setAssetData(commonTemplate[0].type, assetWithCompanyId);
            if(response.status !== 201) {
              return response.data;
            }
          }
        }
        for(let i = 0; i < modelObjectArr.length; i++) {
          if('product_name' in modelObjectArr[i]) {
            await this.create(modelObjectArr[i]);
          }
        }
        return {
          "success": true,
          "status": 201,
          "message": 'ModelObject and Asset created Successfully'
        }
      } else {
        console.log('model object ',modelObject);
        console.log('asset object ',assetObject);
        if('product_name' in assetObject.properties) {
          type AssetWithCompanyId = typeof assetObject & { company_ifric_id?: string };
          let assetWithCompanyId: AssetWithCompanyId = { ...assetObject };
          if (data.company_ifric_id) {
            assetWithCompanyId.company_ifric_id = data.company_ifric_id;
          }
          const response = await this.assetService.setAssetData(commonTemplate[0].type, assetWithCompanyId);
          if(response.status !== 201) {
            return response.data;
          }
        }
        if('product_name' in modelObject) {
          await this.create(modelObject);
        }
        return {
          "success": true,
          "status": 201,
          "message": 'ModelObject and Asset created Successfully'
        }
      }
    } catch(err) {
      throw err;
    }
  }

  async findOne(id: string): Promise<ModelObject> {
    try {
      const modelObject = await this.modelObjectModel.findOne({ id }).exec();
      if (!modelObject) {
        throw new NotFoundException(`ModelObject with id ${id} not found`);
      }
      return modelObject;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      } else {
        throw new InternalServerErrorException('Failed to find ModelObject');
      }
    }
  }

  async findAll(): Promise<ModelObject[]> {
    try {
      return await this.modelObjectModel.find().exec();
    } catch (error) {
      throw new InternalServerErrorException('Failed to retrieve ModelObjects');
    }
  }
  
  async updateModelByProductName(
    product_name: string,
    updateData: Partial<ModelObjectDto>,
  ): Promise<ModelObject> {
    try {
      const updatedModelObject = await this.modelObjectModel.findOneAndUpdate(
        {
          $or: [{ product_name }, { 'properties.product_name': product_name }],
        },
        { $set: updateData },
        { new: true },
      );

      if (!updatedModelObject) {
        throw new NotFoundException(
          `ModelObject with product_name ${product_name} not found`,
        );
      }

      return updatedModelObject;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      } else {
        throw new InternalServerErrorException('Failed to update ModelObject');
      }
    }
  }

}
