import { Controller, Get, Post, Body, Patch, Param, Delete, Req, UseGuards, Query, Sse } from '@nestjs/common';
import { PdtModelService } from './pdt-model.service';
import { CreatePdtModelDto, UpdatePdtModelDto } from './dto/pdt-model.dto';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { MessageEvent } from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiBody, 
  ApiParam,
  ApiBearerAuth 
} from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';

@Controller('pdt-model')
export class PdtModelController {
  constructor(private readonly pdtModelService: PdtModelService) {}

  @UseGuards(AuthGuard)
  @Sse('import-model/:company_ifric_id')
  importModels(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request): Observable<MessageEvent> {
    return this.pdtModelService.importModels(company_ifric_id, req);
  }

  @UseGuards(AuthGuard)
  @Get('import-model-count/:company_ifric_id')
  importModelCount(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    return this.pdtModelService.importModelCount(company_ifric_id, req);
  }

  @UseGuards(AuthGuard)
  @Post('/clone-model-object')
  @ApiOperation({ summary: 'Update model object by product name' })
  @ApiParam({ name: 'product_name', description: 'Product name to update' })
  async cloneModelObject(@Query('clone_product_name') clone_product_name: string, @Query('new_product_name') new_product_name: string, @Query('company_ifric_id') company_ifric_id: string, @Query('user_email') user_email: string, @Req() req: Request) {
    return this.pdtModelService.cloneModelObject(clone_product_name, new_product_name, company_ifric_id, user_email, req);
  }

  @UseGuards(AuthGuard)
  @Post()
  @ApiOperation({ summary: 'Create a new model object' })
  @ApiBody({ 
    description: 'Model object creation details', 
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'product' },
        properties: { 
          type: 'object', 
          example: { 
            name: 'Example Product', 
            description: 'A sample product description' 
          }
        },
        product_name: { type: 'string', example: 'Sample Product' }
      }
    }
  })
  async create(@Body() createModelObjectDto: CreatePdtModelDto, @Req() req: Request){
    return this.pdtModelService.create(createModelObjectDto, req);
  }

  @UseGuards(AuthGuard)
  @Get('find-by-product-name/:company_ifric_id/:product_name')
  @ApiOperation({ summary: 'Find a model object by ID' })
  async fetchModelByProductName(@Param('company_ifric_id') company_ifric_id: string, @Param('product_name') product_name: string) {
    return this.pdtModelService.fetchModelByProductName(company_ifric_id, product_name);
  }

  @UseGuards(AuthGuard)
  @Get('get-all-models/:count')
  getAllModels(@Req() req: Request, @Param('count') count: string) {
    return this.pdtModelService.getAllModels(req, +count);
  }

  @UseGuards(AuthGuard)
  @Get('get-searched-models/:searched_text')
  getSearchedModels(@Req() req: Request, @Param('searched_text') searched_text: string) {
    return this.pdtModelService.filterModelBySearchKey(searched_text, req);
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  @ApiOperation({ summary: 'Find a model object by ID' })
  @ApiParam({ name: 'id', description: 'Model object ID' })
  async findOne(@Param('id') id: string) {
    return this.pdtModelService.findOne(id);
  }

  @UseGuards(AuthGuard)
  @Get('/company-model-object/:companyIfricId')
  @ApiOperation({ summary: 'Find model objects by company IFRIC ID' })
  @ApiParam({ name: 'companyIfricId', description: 'Company IFRIC ID' })
  async findByCompanyIfricId(@Param('companyIfricId') companyIfricId: string) {
    return this.pdtModelService.findByCompanyIfricId(companyIfricId);
  }

  @UseGuards(AuthGuard)
  @Get('/get-all-asset-series-card/:companyIfricId')
  @ApiOperation({ summary: 'Find all asset series details by company IFRIC ID' })
  @ApiParam({ name: 'companyIfricId', description: 'Company IFRIC ID' })
  async findAllAssetSeriesByCompanyIfricId(@Param('companyIfricId') companyIfricId: string, @Req() req: Request) {
    return this.pdtModelService.findAllAssetSeriesByCompanyIfricId(companyIfricId, req);
  }

  @UseGuards(AuthGuard)
  @Get('get-unique-types/:company_ifric_id')
  findUniqueTypes(@Param('company_ifric_id') company_ifric_id: string) {
    return this.pdtModelService.findUniqueTypes(company_ifric_id);
  }

  @UseGuards(AuthGuard)
  @Get('get-archived-company-models/:company_ifric_id')
  unArchivedCompanyModels(@Param('company_ifric_id') company_ifric_id: string) {
    return this.pdtModelService.archivedCompanyModels(company_ifric_id);
  }

  @UseGuards(AuthGuard)
  @Get()
  @ApiOperation({ summary: 'Retrieve all model objects' })
  async findAll() {
    return this.pdtModelService.findAll();
  }

  @UseGuards(AuthGuard)
  @Patch('/update-by-product-name/:product_name')
  @ApiOperation({ summary: 'Update model object by product name' })
  @ApiParam({ name: 'product_name', description: 'Product name to update' })
  @ApiBody({ 
    description: 'Update data', 
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'updated-product' },
        properties: { 
          type: 'object', 
          example: { 
            name: 'Updated Product', 
            description: 'An updated product description' 
          }
        }
      }
    }
  })
  async updateByProductName(
    @Param('product_name') product_name: string,
    @Body() updateData: Partial<UpdatePdtModelDto>,
    @Req() req: Request
  ) {
    return this.pdtModelService.updateModelByProductName(product_name, updateData, req);
  }

  @UseGuards(AuthGuard)
  @Patch('archive/:company_ifric_id/:product_name')
  archive(@Param('company_ifric_id') company_ifric_id: string, @Param('product_name') product_name: string, @Body() data: {user_email: string}) {
    return this.pdtModelService.archive(product_name, company_ifric_id, data.user_email);
  }

  @UseGuards(AuthGuard)
  @Patch('unarchive')
  unArchive(@Body() data: { product_name: string, company_ifric_id: string,user_email:string}) {
    return this.pdtModelService.unArchive(data.product_name, data.company_ifric_id, data.user_email);
  }

  @UseGuards(AuthGuard)
  @Patch('archive-selected-models/:company_ifric_id')
  archiveSelectedAssets(@Param('company_ifric_id') company_ifric_id: string, @Body() data: string[], @Query('user_email') user_email: string) {
    return this.pdtModelService.archiveSelectedModels(data, company_ifric_id, user_email);
  }

  @UseGuards(AuthGuard)
  @Patch('unarchive-selected-models/:company_ifric_id')
  unarchiveSelectedModels(@Param('company_ifric_id') company_ifric_id: string, @Body() data: string[], @Query('user_email') user_email: string) {
    return this.pdtModelService.unarchiveSelectedModels(data, company_ifric_id, user_email);
  }

  @UseGuards(AuthGuard)
  @Patch('set-auto-cert-model')
  @ApiOperation({ summary: 'Set Auto Cert to true for model' })
  @ApiBody({ 
    description: 'Update data', 
    schema: {
      type: 'object',
      properties: {
        product_name: { type: 'string', example: 'product123' },
        company_ifric_id: { type: 'string', example: '12321' },
      }
    }
  })
  setAutoCertModel(@Body() data: { product_name: string, company_ifric_id: string, user_email: string}) {
    return this.pdtModelService.setAutoCertModel(data.company_ifric_id, data.product_name, data.user_email);
  }

  @UseGuards(AuthGuard)
  @Patch('unset-auto-cert-model')
  @ApiOperation({ summary: 'Set Auto Cert to false for model' })
  @ApiBody({ 
    description: 'Update data', 
    schema: {
      type: 'object',
      properties: {
        product_name: { type: 'string', example: 'product123' },
        company_ifric_id: { type: 'string', example: '12321' },
      }
    }
  })
  unSetAutoCertModel(@Body() data: { product_name: string, company_ifric_id: string, user_email: string}) {
    return this.pdtModelService.unSetAutoCertModel(data.company_ifric_id, data.product_name, data.user_email);
  }

  @UseGuards(AuthGuard)
  @Delete('delete-selected-models')
  @ApiOperation({ summary: 'Delete multiple model objects' })
  @ApiBody({ 
    description: 'Array of model objects to delete', 
    schema: {
      type: 'array',
      items: {
        type: 'object',
        example: { id: 'model-id-1' }
      }
    }
  })
  async deleteModels(@Body() data: Record<string, any>[], @Query('company_ifric_id') company_ifric_id: string, @Query('user_email') user_email: string, @Query('import_mode') import_mode: string, @Query('crud_mode') crud_mode: string) {
    return this.pdtModelService.deleteModels(data, company_ifric_id, user_email, import_mode, crud_mode);
  }

  @UseGuards(AuthGuard)
  @Delete(':product_name')
  @ApiOperation({ summary: 'Delete a single model object' })
  @ApiParam({ name: 'product_name', description: 'Model object ID to delete' })
  async deleteModel(@Param('product_name') product_name: string, @Query('company_ifric_id') company_ifric_id: string, @Query('user_email') user_email: string, @Query('import_mode') import_mode: string, @Query('crud_mode') crud_mode: string) {
    return this.pdtModelService.deleteModel(product_name, company_ifric_id, user_email, import_mode, crud_mode);
  }
}
