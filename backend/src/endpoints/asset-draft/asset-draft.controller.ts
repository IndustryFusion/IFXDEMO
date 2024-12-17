import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AssetDraftService } from './asset-draft.service';
import { CreateAssetDraftDto } from './dto/asset-draft.dto';
import { ApiBody } from '@nestjs/swagger';

@Controller('asset-draft')
export class AssetDraftController {
  constructor(private readonly assetDraftService: AssetDraftService) {}

  @Post()
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'exampleType' },
        title: { type: 'string', example: 'Example Title' },
        company_ifric_id: { type: 'string', example: '12345' },
        properties: {
          type: 'object',
          properties: {
            product_name: { type: 'string', example: 'Product Name' },
          },
        },
        draft_name: { type: 'string', example: 'Draft Name' },
      },
    },
  })  
  create(@Body() data: CreateAssetDraftDto) {
    return this.assetDraftService.create(data);
  }

  @Get('get-all-draft/:company_ifric_id')
  findAllByCompanyIfricId(@Param('company_ifric_id') company_ifric_id: string) {
    return this.assetDraftService.findAllByCompanyIfricId(company_ifric_id);
  }

  @Get('get-draft-by-id/:id')
  findById(@Param('id') id: string) {
    return this.assetDraftService.findById(id);
  }

  @Get('get-draft-by-name/:draft_name')
  findByName(@Param('draft_name') draft_name: string) {
    return this.assetDraftService.findByName(draft_name);
  }

  @Patch('update-draft-by-id/:id')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'updatedType' },
        title: { type: 'string', example: 'Updated Title' },
        company_ifric_id: { type: 'string', example: '67890' },
        properties: {
          type: 'object',
          properties: {
            product_name: { type: 'string', example: 'Updated Product Name' },
          },
        },
        draft_name: { type: 'string', example: 'Updated Draft Name' },
      },
    },
  })  
  updateById(@Param('id') id: string, @Body() data: CreateAssetDraftDto) {
    return this.assetDraftService.updateById(id, data);
  }

  @Patch('update-draft-by-name/:draft_name')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', example: 'anotherType' },
        title: { type: 'string', example: 'Another Title' },
        company_ifric_id: { type: 'string', example: '54321' },
        properties: {
          type: 'object',
          properties: {
            product_name: { type: 'string', example: 'Another Product Name' },
          },
        },
        draft_name: { type: 'string', example: 'Another Draft Name' },
      },
    },
  })  
  updateByName(@Param('draft_name') draft_name: string, @Body() data: CreateAssetDraftDto) {
    return this.assetDraftService.updateByName(draft_name, data);
  }

  @Delete('delete-draft-by-id/:id')
  deleteById(@Param('id') id: string) {
    return this.assetDraftService.deleteById(id);
  }

  @Delete('delete-draft-by-name/:draft_name')
  deleteByName(@Param('draft_name') draft_name: string) {
    return this.assetDraftService.deleteByName(draft_name);
  }
}
