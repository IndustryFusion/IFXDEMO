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

import { Controller, Post, Put, UploadedFile, UseInterceptors, Logger , Get, Param, Res, NotFoundException, BadRequestException, Body, UploadedFiles } from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { FileService } from './file.service';
import { extname } from 'path';
import { Response } from 'express';  
import { ApiConsumes, ApiBody } from '@nestjs/swagger';
import type { Express } from 'express';

@Controller('file')
export class FileController {
  private logger = new Logger(FileController.name);
  constructor(private readonly fileService: FileService) {}

    @Post()
    @ApiConsumes('multipart/form-data')
    @ApiBody({
      description: 'File upload endpoint',
      required: true,
      schema: {
        type: 'object',
        properties: {
          file: {
            type: 'string',
            format: 'binary',
            description: 'Upload a file (images or PDF only)',
          },
        },
      },
    })        
    @UseInterceptors(
      FileInterceptor('file', {
        fileFilter: (req, file, cb) => {
          const ext = extname(file.originalname);
          if (
            ext !== '.png' &&
            ext !== '.jpg' &&
            ext !== '.jpeg' &&
            ext !== '.pdf'
          ) {
            return cb(
              new BadRequestException(
                'Only images (.png, .jpg, .jpeg) and .pdf files are allowed!',
              ),
              false,
            );
          }
          cb(null, true);
        },
        limits: { fileSize: 1024 * 1024 * 10 },
      }),
    )

    async fileUpload(@UploadedFile() file) {
      try {
        return await this.fileService.fileUpload({
          ...file
        }, 'image');
      } catch(err) {
        this.logger.error('Failed to Upload File ',err.stack);
        throw err;
      }
    }

  @Post('/xana')
  @UseInterceptors(FilesInterceptor('files'))
  async xanaFileUpload(@UploadedFiles() files: Express.Multer.File[], @Body() body: any) {
    const uploadData = {
      files,
      keys: body.keys,
      productType: body.productType,
    };
    console.log("Upload data received in controller:", uploadData);
    return await this.fileService.xanaFileUpload(uploadData);
  }

}
