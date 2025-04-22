import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { ModelDraftService } from './model-draft.service';
import { ApiTags, ApiBody, ApiParam, ApiOperation } from '@nestjs/swagger';

@ApiTags('Model Draft')
@Controller('model-draft')
export class ModelDraftController {
  constructor(private readonly modelDraftService: ModelDraftService) {}

  @Post()
  @ApiBody({
    description: 'Create a new model draft',
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', description: 'Type of the draft' },
        title: { type: 'string', description: 'Title of the draft' },
        company_ifric_id: { type: 'string', description: 'Company IFRIC ID' },
        properties: {
          type: 'object',
          properties: {
            product_name: { type: 'string', description: 'Product Name' },
          },
          required: ['product_name'],  // Correctly using required field as an array of strings
        },
        draft_name: { type: 'string', description: 'Name of the draft' },
      },
      required: ['draft_name', 'properties'],  // Correctly specifying required fields as an array
    },
  })
  create(@Body() data: any) {
    return this.modelDraftService.create(data);
  }

  @Get('get-all-draft/:company_ifric_id')
  @ApiParam({
    name: 'company_ifric_id',
    description: 'IFRIC company ID to filter drafts',
    example: '1234567890abcdef',
  })
  findAllByCompanyIfricId(@Param('company_ifric_id') company_ifric_id: string) {
    return this.modelDraftService.findAllByCompanyIfricId(company_ifric_id);
  }

  @Get('get-draft-by-id/:id')
  @ApiParam({
    name: 'id',
    description: 'ID of the model draft to retrieve',
    example: 'abcdef1234567890',
  })
  findById(@Param('id') id: string) {
    return this.modelDraftService.findById(id);
  }

  @Get('get-draft-by-name/:draft_name')
  @ApiParam({
    name: 'draft_name',
    description: 'Name of the draft to retrieve',
    example: 'Draft Model Name',
  })
  findByName(@Param('draft_name') draft_name: string) {
    return this.modelDraftService.findByName(draft_name);
  }

  @Patch('update-draft-by-id/:id')
  @ApiBody({
    description: 'Update the model draft by ID',
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', description: 'Type of the draft' },
        title: { type: 'string', description: 'Title of the draft' },
        company_ifric_id: { type: 'string', description: 'Company IFRIC ID' },
        properties: {
          type: 'object',
          properties: {
            product_name: { type: 'string', description: 'Product Name' },
          },
          required: ['product_name'],  // Correctly using required field as an array of strings
        },
        draft_name: { type: 'string', description: 'Name of the draft' },
      },
      required: ['draft_name', 'properties'],  // Correctly specifying required fields as an array
    },
  })
  @ApiParam({
    name: 'id',
    description: 'ID of the draft to update',
    example: 'abcdef1234567890',
  })
  updateById(@Param('id') id: string, @Body() data: any) {
    return this.modelDraftService.updateById(id, data);
  }

  @Patch('update-draft-by-name/:draft_name')
  @ApiBody({
    description: 'Update the model draft by name',
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string', description: 'Type of the draft' },
        title: { type: 'string', description: 'Title of the draft' },
        company_ifric_id: { type: 'string', description: 'Company IFRIC ID' },
        properties: {
          type: 'object',
          properties: {
            product_name: { type: 'string', description: 'Product Name' },
          },
          required: ['product_name'],  // Correctly using required field as an array of strings
        },
        draft_name: { type: 'string', description: 'Name of the draft' },
      },
      required: ['draft_name', 'properties'],  // Correctly specifying required fields as an array
    },
  })
  @ApiParam({
    name: 'draft_name',
    description: 'Name of the draft to update',
    example: 'Draft Model Name',
  })
  updateByName(@Param('draft_name') draft_name: string, @Body() data: any) {
    return this.modelDraftService.updateByName(draft_name, data);
  }

  @Delete('delete-draft-by-id/:id')
  @ApiParam({
    name: 'id',
    description: 'ID of the draft to delete',
    example: 'abcdef1234567890',
  })
  deleteById(@Param('id') id: string) {
    return this.modelDraftService.deleteById(id);
  }

  @Delete('delete-draft-by-name/:company_ifric_id/:draft_name')
  @ApiParam({
    name: 'draft_name',
    description: 'Name of the draft to delete',
    example: 'Draft Model Name',
  })
  deleteByName(@Param('company_ifric_id') company_ifric_id: string, @Param('draft_name') draft_name: string) {
    return this.modelDraftService.deleteByName(company_ifric_id, draft_name);
  }

  @Delete('delete-selected-model-draft')
  @ApiOperation({ summary: 'Delete multiple model drafts' })
  @ApiBody({ 
    description: 'Array of model drafts to delete', 
    schema: {
      type: 'array',
      items: {
        type: 'object',
        example: { id: 'model-id-1' }
      }
    }
  })
  async deleteModels(@Body() data: Record<string, any>[]) {
    return this.modelDraftService.deleteModelDrafts(data);
  }
}
