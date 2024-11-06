import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { AssetDraftService } from './asset-draft.service';
import { CreateAssetDraftDto } from './dto/asset-draft.dto';

@Controller('asset-draft')
export class AssetDraftController {
  constructor(private readonly assetDraftService: AssetDraftService) {}

  @Post()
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
  updateById(@Param('id') id: string, @Body() data: CreateAssetDraftDto) {
    return this.assetDraftService.updateById(id, data);
  }

  @Patch('update-draft-by-name/:draft_name')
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
