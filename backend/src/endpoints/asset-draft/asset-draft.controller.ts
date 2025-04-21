import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ApiBody, ApiOperation } from '@nestjs/swagger';
import { AssetDraftService } from './asset-draft.service';
import { CreateAssetDraftDto } from './dto/asset-draft.dto';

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

  @Delete('delete-draft-by-name/:company_ifric_id/:draft_name')
  deleteByName(@Param('company_ifric_id') company_ifric_id: string, @Param('draft_name') draft_name: string) {
    return this.assetDraftService.deleteByName(company_ifric_id, draft_name);
  }

  @Delete('delete-selected-asset-draft')
  @ApiOperation({ summary: 'Delete multiple asset drafts' })
  @ApiBody({ 
    description: 'Array of asset drafts to delete', 
    schema: {
      type: 'array',
      items: {
        type: 'object',
        example: { id: 'model-id-1' }
      }
    }
  })
  async deleteModels(@Body() data: Record<string, any>[]) {
    return this.assetDraftService.deleteAssetDrafts(data);
  }
}
