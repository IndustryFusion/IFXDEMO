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


import { Controller, Get, Post, Body, Patch, Param, Delete, NotFoundException, Req, Res, Session, Query, UseGuards } from '@nestjs/common';
import { AssetService } from './asset.service';
import { Request } from 'express';
import { ApiBody } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';
@Controller('asset')
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  @UseGuards(AuthGuard)
  @Get('get-filter-data/:id')
  async getFilteredData(@Param('id') id: string, @Req() req: Request) {
    try {
      return await this.assetService.getFilteredData(id, req);
    } catch(err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Get('/company-specific-asset/:id')
  async getAssetData(@Param('id') id: string, @Req() req: Request) {
    try {
      return await this.assetService.getAssetData(id, req);
    } catch (err) {
      throw err;
    }
  }

  @Get('type=:type')
  async getAssetByType(type: string) {
    try {
      return await this.assetService.getAssetByType(type);
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Get('get-asset-by-product')
  async getAssetByProduct(@Query('product_name') product_name: string, @Query('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    try {
      return await this.assetService.getAssetByProduct(company_ifric_id, product_name, req);
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Get('get-dashboard-data/:company_ifric_id')
  async getDashboardData(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    try {
      return await this.assetService.getDashboardData(company_ifric_id, req);
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  async getAssetDataById(@Param('id') id: string, @Req() req: Request) {
    try {
      return await this.assetService.getAssetDataById(id, req);
    } catch (err) {
      throw err;
    }
  }

  @Get(':id/keyvalues')
  async getkeyValuesById(@Param('id') id: string) {
    try {
      return await this.assetService.getkeyValuesById(id);
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Get('/get-owner-asset/:company_ifric_id')
  async getOwnerAssets(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    try {
      return await this.assetService.getOwnerAssets(company_ifric_id, req);
    } catch(err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Get('/get-ifx-ready-asset/:company_ifric_id')
  async getIFXReadyAssets(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    try {
      return await this.assetService.getIFXReadyAssets(company_ifric_id, req);
    } catch(err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Post('delete-recreate')
  async deleteAndRecreateAsset(@Body() data, @Req() req: Request) {
    try {
      const response = await this.assetService.deleteAndRecreateAsset(data.templateId, data, req);
      return response;
    } catch (err) {
      throw err;
    }
  }

  // @UseGuards(AuthGuard)
  // @Post('create-asset-pdt/:id')
  // async createAssetInPdt(@Param('id') company_ifric_id: string, @Body() data: string[], @Req() req: Request) {
  //   try {
  //     const response = await this.assetService.createAssetInPdt(company_ifric_id, data, req);
  //     return response;
  //   } catch (err) {
  //     throw err;
  //   }
  // }

  @UseGuards(AuthGuard)
  @Post('/new-pdt-creation/:templateId')
  @ApiBody({
    description: 'Data to update the template',
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'TypeA' },
        title: { type: 'string', example: 'Template A' },
        description: { type: 'string', example: 'This is a template for product A' },
        company_ifric_id: { type: 'string', example: '12345' },
        assetId: { type: 'string', example: 'asset123' },
        templateId: { type: 'string', example: 'template123' },
        properties: {
          type: 'object',
          additionalProperties: true, // Allows flexibility if `IcsField` has a complex structure
        },
      },
    },
  })  
  async setAssetData(@Param('templateId') templateId: string, @Body() data, @Req() req: Request) {
    try {
      const response = await this.assetService.setAssetData(templateId, data, req);
      if(response['status'] == 200 || response['status'] == 201) {
        return {
          success: true,
          status: response['status'],
          message: response['statusText'],
          id: response['id'],
        }
      } else {
        return response;
      }
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Post('import-assets')
  @ApiBody({
    description: 'Data to update the template',
    schema: {
      type: 'object',
      properties: {
        company_ifric_id: { type: 'string', example: '12345' },
        user_email: { type: 'string', example: 'abc@gmail.com'},
        assets: { type: 'array', example: [{
          type: { type: 'string', example: 'TypeA' },
          title: { type: 'string', example: 'Template A' },
          description: { type: 'string', example: 'This is a template for product A' },
          properties: {
            type: 'object',
            additionalProperties: true, // Allows flexibility if `IcsField` has a complex structure
          },
        }]
      },
      }
    },
  })  
  async importAsset(@Body() data, @Req() req: Request) {
    return await this.assetService.importAssets(data, req);
  }

  @UseGuards(AuthGuard)
  @Post('clone-asset/:asset_ifric_id')
  async cloneAsset(@Param('asset_ifric_id') asset_ifric_id: string, @Body() data: { asset_serial_number: string, company_ifric_id: string, user_email: string }, @Req() req: Request) {
    return await this.assetService.cloneAsset(asset_ifric_id, data, req);
  }

  @UseGuards(AuthGuard)
  @Post('certify-model-assets')
  @ApiBody({
    description: 'Data to auto certify product specific assets',
    schema: {
      type: 'object',
      properties: {
        company_ifric_id: { type: 'string', example: '12345' },
        user_email: { type: 'string', example: 'abc@gmail.com'},
        product_name: { type: 'string', example: "product123"}
      }
    },
  })
  async certifyModelAssets(@Body() data: { company_ifric_id: string, product_name: string, user_email: string, privateKey: string }, @Req() req: Request) {
    return await this.assetService.certifyModelAssets(data, req);
  }


  @UseGuards(AuthGuard)
  @Patch('generate-pdt/:id')
  @ApiBody({
    description: 'Data to update the template',
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'TypeA' },
        title: { type: 'string', example: 'Template A' },
        description: { type: 'string', example: 'This is a template for product A' },
        company_ifric_id: { type: 'string', example: '12345' },
        assetId: { type: 'string', example: 'asset123' },
        templateId: { type: 'string', example: 'template123' },
        properties: {
          type: 'object',
          additionalProperties: true, // Allows flexibility if `IcsField` has a complex structure
        },
      },
    },
  })  
  async generatePdt(@Param('id') id: string, @Body() data, @Req() req: Request) {
    try {
      const response = await this.assetService.generatePdt(id, data, req);
      if(response['status'] == 200 || response['status'] == 204) {
        return {
          success: true,
          status: response['status'],
          message: 'PDT Generated Successfully',
        }
      } else {
        return response;
      }
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Patch('update-product-from-model')
  @ApiBody({
    description: 'Data to update the template',
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'TypeA' },
        title: { type: 'string', example: 'Template A' },
        description: { type: 'string', example: 'This is a template for product A' },
        company_ifric_id: { type: 'string', example: '12345' },
        assetId: { type: 'string', example: 'asset123' },
        templateId: { type: 'string', example: 'template123' },
        properties: {
          type: 'object',
          additionalProperties: true, // Allows flexibility if `IcsField` has a complex structure
        },
      },
    },
  })    
  async updateProductByModel(@Body() data) {
    try {
      const response = await this.assetService.updateProductByModel(data);
      if(response['status'] == 200 || response['status'] == 204) {
        return {
          success: true,
          status: response['status'],
          message: 'Updated Successfully',
        };
      } else {
        return response;
      }
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Patch('generate-pdt-from-model')
  @ApiBody({
    description: 'Data to update the template',
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'TypeA' },
        title: { type: 'string', example: 'Template A' },
        description: { type: 'string', example: 'This is a template for product A' },
        company_ifric_id: { type: 'string', example: '12345' },
        assetId: { type: 'string', example: 'asset123' },
        templateId: { type: 'string', example: 'template123' },
        properties: {
          type: 'object',
          additionalProperties: true, // Allows flexibility if `IcsField` has a complex structure
        },
      },
    },
  })    
  async generateBulkPdt(@Body() data, @Req() req: Request) {
    try {
      return await this.assetService.generateBulkPdt(data, req);
    } catch (err) {
      throw err;
    }
  }

  @Patch(':id')
  @ApiBody({
    description: 'Data to update the template',
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'TypeA' },
        title: { type: 'string', example: 'Template A' },
        description: { type: 'string', example: 'This is a template for product A' },
        company_ifric_id: { type: 'string', example: '12345' },
        assetId: { type: 'string', example: 'asset123' },
        templateId: { type: 'string', example: 'template123' },
        properties: {
          type: 'object',
          additionalProperties: true, // Allows flexibility if `IcsField` has a complex structure
        },
      },
    },
  })  
  async updateAssetById(@Param('id') id: string, @Body() data, @Req() req: Request) {
    try {
      const response = await this.assetService.updateAssetById(id, data, req);
      if(response['status'] == 200 || response['status'] == 204) {
        return {
          success: true,
          status: response['status'],
          message: 'Updated Successfully',
        }
      } else {
        return response;
      }
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  async deleteAssetById(@Param('id') id: string, @Query('company_ifric_id') company_ifric_id: string, @Query('user_email') user_email: string, @Query('import_mode') import_mode: string, @Query('crud_mode') crud_mode: string, @Req() req: Request) {
    try {
      const response = await this.assetService.deleteAssetById(id, company_ifric_id, user_email, import_mode, crud_mode, req);
      if(response['status'] == 200 || response['status'] == 204) {
        return {
          success: true,
          status: response['status'],
          message: 'Deleted Successfully',
        }
      }
    } catch (err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Delete('delete-selected-assets')
  async deleteAssets(@Body() data: string[], @Query('company_ifric_id') company_ifric_id: string, @Query('user_email') user_email: string, @Query('import_mode') import_mode: string, @Query('crud_mode') crud_mode: string, @Req() req: Request) {
    try {
      const response = await this.assetService.deleteAssets(data, company_ifric_id, user_email, import_mode, crud_mode, req);
      if(response['status'] == 200 || response['status'] == 204) {
        return {
          success: true,
          status: response['status'],
          message: 'Deleted Successfully',
        };
      }
    } catch (err) {
      throw err;
    }
  }
}
