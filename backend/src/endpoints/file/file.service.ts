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

import { Injectable, OnModuleInit, NotFoundException } from '@nestjs/common';
import { S3 } from 'aws-sdk';
import { extname } from 'path';
import { HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';
import { Request } from 'express';
import * as FormData from 'form-data';
@Injectable()
export class FileService implements OnModuleInit{
  private s3:S3;
  private readonly registryUrl = process.env.IFRIC_REGISTRY_BACKEND_URL;
  private readonly xanaUrl = process.env.XANA_BACKEND_URL;

  onModuleInit() {
    this.initializeS3Client();
  }
  // Initialize the S3 client with your IONOS S3 credentials
  private initializeS3Client() {
    this.s3 = new S3({
      accessKeyId: process.env.S3_ACCESS_KEY,
      secretAccessKey: process.env.S3_SECRET_KEY,
      endpoint: process.env.S3_URL,
    });
  }

  convertBytesToGB(bytes: number) {
    const bytesInGB = 1024 * 1024 * 1024; 
    return bytes / bytesInGB;
  }

    async fileUpload(file, folderName: string): Promise<any> {
        if (!this.s3) {
          this.initializeS3Client();
        }

        const bucketName = process.env.S3_BUCKET;

        let key: string;
        //if file name contains word QRCode_ then keep the original name
        if (file.originalname.includes('QRCode_')) {
          key = file.originalname;
        } else {
          // Generate the key using the unique suffix and original file extension
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          key = file.fieldname + '-' + uniqueSuffix + extname(file.originalname);
        }

        // Upload the file to IONOS S3
        const s3UploadParams = {
        Body: file.buffer,
        Bucket: bucketName,
        Key: key,
        };

        try {
            const response = await this.s3.upload(s3UploadParams).promise();
            return response.Location;
        } catch (err) {
          if (err instanceof HttpException) {
            throw err;
          } else if(err.response) {
            throw new HttpException(err.response.data.message, err.response.status);
          } else {
            throw new HttpException(err.message || err.code, HttpStatus.NOT_FOUND);
          }
        }
    }

  async updateStorageLimit(company_ifric_id: string, data: string[], req: Request) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const bucketName = process.env.S3_BUCKET;

      const subscriptionDppAccessResponse = await axios.get(`${this.registryUrl}/auth/get-subscription-dpp-access-by-company-ifric-id/${company_ifric_id}`, { headers: registryHeaders });
      if(subscriptionDppAccessResponse.data) {
        const totalSize = (
          await Promise.all(
          data.map(async (link) => {
            try {
              const fileData = await this.s3.headObject({ Bucket: bucketName, Key: link.split('/').pop() }).promise();
              return fileData.ContentLength ? this.convertBytesToGB(fileData.ContentLength) : 0;
            } catch(err) {
              return 0;
            }
          })
        )).reduce((acc, size) => acc + size, 0);
        
        if(subscriptionDppAccessResponse.data.dpp_base_storage_remaining > 0 && subscriptionDppAccessResponse.data.dpp_base_storage_remaining >= totalSize) {
          await axios.patch(`${this.registryUrl}/auth/update-subscription-dpp-access-by-company-subscription-id/${subscriptionDppAccessResponse.data.company_subscription_id}`, { $inc: {dpp_base_storage_remaining: - parseFloat(totalSize.toFixed(4)) }}, { headers: registryHeaders });
          return { status: 204, message: "base storage updated successfully" };
        } else if(subscriptionDppAccessResponse.data.storage_addon && subscriptionDppAccessResponse.data.addon_storage_limit > 0 && subscriptionDppAccessResponse.data.addon_storage_remaining > 0 && subscriptionDppAccessResponse.data.addon_storage_remaining >= totalSize) {
          await axios.patch(`${this.registryUrl}/auth/update-subscription-dpp-access-by-company-subscription-id/${subscriptionDppAccessResponse.data.company_subscription_id}`, { $inc: {addon_storage_remaining: - parseFloat(totalSize.toFixed(4)) }}, { headers: registryHeaders });
          return { status: 204, message: "addon storage updated successfully" };
        } else {
          throw new HttpException("Storage limit exceeded please buy plan to add limits", HttpStatus.CONFLICT);
        }
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async checkStorage(company_ifric_id: string, data: string[], req: Request) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      const bucketName = process.env.S3_BUCKET;
      const subscriptionDppAccessResponse = await axios.get(`${this.registryUrl}/auth/get-subscription-dpp-access-by-company-ifric-id/${company_ifric_id}`, { headers: registryHeaders });
      if(subscriptionDppAccessResponse.data) {
        const totalSize = (
          await Promise.all(
          data.map(async (link) => {
            try {
              const fileData = await this.s3.headObject({ Bucket: bucketName, Key: link.split('/').pop() }).promise();
              return fileData.ContentLength ? this.convertBytesToGB(fileData.ContentLength) : 0;
            } catch(err) {
              return 0;
            }
          })
        )).reduce((acc, size) => acc + size, 0);
        
        if(subscriptionDppAccessResponse.data.dpp_base_storage_remaining > 0 && subscriptionDppAccessResponse.data.dpp_base_storage_remaining >= totalSize) {
          return true;
        } else if(subscriptionDppAccessResponse.data.storage_addon && subscriptionDppAccessResponse.data.addon_storage_limit > 0 && subscriptionDppAccessResponse.data.addon_storage_remaining > 0 && subscriptionDppAccessResponse.data.addon_storage_remaining >= totalSize) {
          return true;
        } else {
          throw new HttpException("Storage limit exceeded please buy plan to add limits", HttpStatus.CONFLICT);
        }
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async xanaFileUpload(data: Record<string, any>) {
    try {
      const formData = new FormData();
      
      data.files.forEach((file: Express.Multer.File) => {
        formData.append('files', file.buffer, file.originalname);
      });

      // Append other fields
      formData.append('keys', data.keys);
      formData.append('productType', data.productType);

      // get multipart headers from formData
      const headers = formData.getHeaders();

      // const headers = formData.getHeaders();
      const response = await axios.post(`${this.xanaUrl}/extract`, formData, {headers});
      return {
        status: 201,
        message: "Files uploaded successfully",
        data: response.data.data
      }      
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }
}
