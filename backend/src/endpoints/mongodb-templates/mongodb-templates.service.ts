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
import axios from 'axios';
import * as dotenv from 'dotenv';
import { HttpException, HttpStatus } from '@nestjs/common';
dotenv.config();
const templateSandboxUrl = process.env.TEMPLATE_SANDBOX_BACKEND_URL;

@Injectable()
export class MongodbTemplatesService {
  constructor() { }


  private encode(title: string): string {
    return encodeURIComponent(title);
  }

  //only get ifx_reday :{deafult :true} tenplates
  async getTemplates() {
    try {
      const { data: list } = await axios.get(`${templateSandboxUrl}/templates/mongo-templates`);
      const nested = await Promise.all(list.map(t => this.getTemplateById(this.encode(t.title))),);
      const detailed = nested.flat();
  
      const filtered = detailed.filter(tpl => {
        try {
          const schema =
            typeof tpl.template_data === 'string'
              ? JSON.parse(tpl.template_data)
              : tpl.template_data;
  
          const defVal = schema?.properties?.ifx_ready?.default;
          return defVal === 'true' || defVal === true;
        } catch {
          return false; 
        }
      });
  
      return filtered;        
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

  async getTemplateById(id: string) {
    try {
      const response = await axios.get(`${templateSandboxUrl}/templates/mongo-templates/${id}`);
      return response.data;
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

  async getTemplateByMongoId(id: string) {
    try {
      const response = await axios.get(`${templateSandboxUrl}/templates/mongo-templates/mongo/${id}`);
      return response.data;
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

  async getTemplateByType(type: string) {
    try {
      const response = await axios.get(`${templateSandboxUrl}/templates/mongo-templates/type/${btoa(type)}`);
      return response.data;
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

  async getTemplateByTypeEncoded(type: string) {
    try {
      const response = await axios.get(`${templateSandboxUrl}/templates/mongo-templates/type/${type}`);
      return response.data;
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

  async getModelCreationCustomProperties(company_ifric_id: string, template_id: string) {
    try {
      const response = await axios.get(`${templateSandboxUrl}/custom-properties/${company_ifric_id}/${template_id}/model-creation`);
      return response.data;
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

  async getAssetCreationCustomProperties(company_ifric_id: string, template_id: string, model_name: string) {
    try {
      const response = await axios.get(`${templateSandboxUrl}/custom-properties/${company_ifric_id}/${template_id}/asset-creation`,
        {
          params: {
            model_name: decodeURIComponent(model_name)
          }
        }
      );
      return response.data;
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

  async createModelCustomProperties(data: Record<string, any>) {
    try {
      const response = await axios.post(`${templateSandboxUrl}/custom-properties/model-creation`, data);
      return response.data;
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

  async createAssetCustomProperties(data: Record<string, any>, model_name: string) {
    try {
      const response = await axios.post(`${templateSandboxUrl}/custom-properties/asset-creation/${model_name}`, data);
      return response.data;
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

  async updateCustomProperties(company_ifric_id: string, template_id: string, customPropertyKey: string, data: Record<string,any>) {
    try {
      const response = await axios.patch(`${templateSandboxUrl}/custom-properties/${company_ifric_id}/${template_id}/${customPropertyKey}`, data);
      return response.data;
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

  async updateAssetCustomProperties(company_ifric_id: string, template_id: string, model_name: string, customPropertyKey: string, data: Record<string,any>) {
    try {
      const response = await axios.patch(`${templateSandboxUrl}/custom-properties/${company_ifric_id}/${template_id}/${model_name}/${customPropertyKey}`, data);
      return response.data;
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

  async deleteCustomProperties(company_ifric_id: string, template_id: string, customPropertyKey: string) {
    try {
      const response = await axios.delete(`${templateSandboxUrl}/custom-properties/${company_ifric_id}/${template_id}/${customPropertyKey}`);
      return response.data;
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

  async deleteAssetCustomProperties(company_ifric_id: string, template_id: string, model_name: string, customPropertyKey: string) {
    try {
      const response = await axios.delete(`${templateSandboxUrl}/custom-properties/${company_ifric_id}/${template_id}/${model_name}/${customPropertyKey}`);
      return response.data;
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
}
