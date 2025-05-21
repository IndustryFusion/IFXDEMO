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

  async getTemplates() {
    try {
      const response = await axios.get(`${templateSandboxUrl}/templates/mongo-templates`);
      console.log("template",response.data );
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

  async createCustomProperties(data: Record<string, any>) {
    try {
      const response = await axios.post(`${templateSandboxUrl}/custom-properties`, data);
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
