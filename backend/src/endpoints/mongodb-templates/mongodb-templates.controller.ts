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

import { Controller, Get, NotFoundException, Query, Param, Patch, Body, Post, Delete } from '@nestjs/common';
import { MongodbTemplatesService } from './mongodb-templates.service';

@Controller('mongodb-templates')
export class MongodbTemplatesController {
  constructor(private readonly mongodbTemplatesService: MongodbTemplatesService) {}

  @Get()
  async getTemplates() {
    try {
      return await this.mongodbTemplatesService.getTemplates();
    } catch (err) {
      throw err;
    }
  }

  @Get('/filter')
  filterTemplate(@Query('query') query: string) {
    try {
      return this.mongodbTemplatesService.searchTemplateByLevel(decodeURIComponent(query));
    } catch (err) {
      throw err;
    }
  }

  @Get('/h1')
  getH1Templates() {
    try {
      return this.mongodbTemplatesService.getH1Templates();
    } catch (err) {
      throw err;
    }
  }

  @Get('/hierarchy-level/:h1Value')
  getChildrenTemplates(@Param('h1Value') h1Value: string) {
    try {
      return this.mongodbTemplatesService.getChildrenTemplates(h1Value);
    } catch (err) {
      throw err;
    }
  }

  @Get('/industrial')
  getIndustrialTemplates() {
    try {
      return this.mongodbTemplatesService.getIndustrialTemplates();
    } catch (err) {
      throw err;
    }
  }

  @Get('/custom-properties/model-creation/:company_ifric_id/:template_id')
  async getModelCreationCustomProperties(@Param('company_ifric_id') company_ifric_id: string, @Param('template_id') template_id: string) {
    try {
      return await this.mongodbTemplatesService.getModelCreationCustomProperties(company_ifric_id, template_id);
    } catch (err) {
      throw err;
    }
  }

  @Get('/custom-properties/asset-creation/:company_ifric_id/:template_id')
  async getAssetCreationCustomProperties(@Param('company_ifric_id') company_ifric_id: string, @Param('template_id') template_id: string,  @Query('model_name') model_name: string) {
    try {
      return await this.mongodbTemplatesService.getAssetCreationCustomProperties(company_ifric_id, template_id, model_name);
    } catch (err) {
      throw err;
    }
  }

  @Get('/get-template-type/:id')
  async getTemplateByType(@Param('id') id: string) {
    try {
      return await this.mongodbTemplatesService.getTemplateByTypeEncoded(id);
    } catch (err) {
      throw err;
    }
  }

  @Get(':id')
  async getTemplateById(@Param('id') id: string){
    try {
      return await this.mongodbTemplatesService.getTemplateById(id);
    } catch (err) {
      throw err;
    }
  }

  @Post('/by-leaf-type')
  getAllTemplatesByLeafType(@Body() types: string[]) {
    try {
      return this.mongodbTemplatesService.getAllTemplatesByLeafType(types);
    } catch (err) {
      throw err;
    }
  }

  @Post('/custom-properties/model-creation')
  async createModelCustomProperties(@Body() data: Record<string,any>){
    try {
      return await this.mongodbTemplatesService.createModelCustomProperties(data);
    } catch (err) {
      throw err;
    }
  }

  @Post('/custom-properties/asset-creation/:model_name')
  async createAssetCustomProperties(@Body() data: Record<string,any>, @Param('model_name') model_name: string){
    try {
      return await this.mongodbTemplatesService.createAssetCustomProperties(data, model_name);
    } catch (err) {
      throw err;
    }
  }

  @Patch('/custom-properties/:company_ifric_id/:template_id/:model_name/:custom_property_key')
  async updateAssetCustomProperties(@Param('company_ifric_id') company_ifric_id: string, @Param('template_id') template_id: string, @Param('model_name') model_name: string, @Param('custom_property_key') custom_property_key: string, @Body() data: Record<string,any>){
    try {
      return await this.mongodbTemplatesService.updateAssetCustomProperties(company_ifric_id, template_id, model_name, custom_property_key, data);
    } catch (err) {
      throw err;
    }
  }

  @Patch('/custom-properties/:company_ifric_id/:template_id/:custom_property_key')
  async updateCustomProperties(@Param('company_ifric_id') company_ifric_id: string, @Param('template_id') template_id: string, @Param('custom_property_key') custom_property_key: string, @Body() data: Record<string,any>){
    try {
      return await this.mongodbTemplatesService.updateCustomProperties(company_ifric_id, template_id, custom_property_key, data);
    } catch (err) {
      throw err;
    }
  }

  @Delete('/custom-properties/:company_ifric_id/:template_id/:model_name/:custom_property_key')
  async deleteAssetCustomProperties(@Param('company_ifric_id') company_ifric_id: string, @Param('template_id') template_id: string, @Param('model_name') model_name: string, @Param('custom_property_key') custom_property_key: string, @Body() data: Record<string,any>){
    try {
      return await this.mongodbTemplatesService.deleteAssetCustomProperties(company_ifric_id, template_id, model_name, custom_property_key);
    } catch (err) {
      throw err;
    }
  }

  @Delete('/custom-properties/:company_ifric_id/:template_id/:custom_property_key')
  async deleteCustomProperties(@Param('company_ifric_id') company_ifric_id: string, @Param('template_id') template_id: string, @Param('custom_property_key') custom_property_key: string, @Body() data: Record<string,any>){
    try {
      return await this.mongodbTemplatesService.deleteCustomProperties(company_ifric_id, template_id, custom_property_key);
    } catch (err) {
      throw err;
    }
  }

}
