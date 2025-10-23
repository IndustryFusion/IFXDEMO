import { Controller, Get, Post, Body, Patch, Param, Delete, Req, Query, UseGuards } from '@nestjs/common';
import { PdtAssetCacheService } from './pdt-asset-cache.service';
import { CreatePdtAssetCacheDto, UpdatePdtAssetCacheDto } from './dto/pdt-asset-cache.dto';
import { Request } from 'express';
import { AuthGuard } from '../auth/auth.guard';

@Controller('pdt-asset-cache')
export class PdtAssetCacheController {
  constructor(private readonly pdtAssetCacheService: PdtAssetCacheService) {}

  @UseGuards(AuthGuard)
  @Post()
  create(@Body() createAssetCacheDto: CreatePdtAssetCacheDto, @Req() req: Request) {
    return this.pdtAssetCacheService.create(createAssetCacheDto, req);
  }

  @Get('get-unique-type-products/:count')
  getUniqueTypeProducts(@Param('count') count: string) {
    return this.pdtAssetCacheService.getUniqueTypeProducts(+count);
  }

  @Get('get-archived-company-assets/:company_ifric_id')
  archivedCompanyAssets(@Param('company_ifric_id') company_ifric_id: string) {
    return this.pdtAssetCacheService.archivedCompanyAssets(company_ifric_id);
  }

  @Get('get-unarchived-company-assets/:company_ifric_id')
  unArchivedCompanyAssets(@Param('company_ifric_id') company_ifric_id: string) {
    return this.pdtAssetCacheService.unArchivedCompanyAssets(company_ifric_id);
  }

  @Get('get-model-specific-assets/:company_ifric_id/:model')
  getModelSpecificAssets(@Param('company_ifric_id') company_ifric_id: string, @Param('model') model: string) {
    return this.pdtAssetCacheService.getModelSpecificAssets(company_ifric_id, model);
  }

  @Get('get-assets-and-owner-details/:company_ifric_id')
  getAssetsAndOwnerDetails(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    return this.pdtAssetCacheService.getAssetsAndOwnerDetails(company_ifric_id, req);
  }

  @Get()
  findAll() {
    return this.pdtAssetCacheService.findAll();
  }

  @UseGuards(AuthGuard)
  @Get(':asset_ifric_id')
  findOne(@Param('asset_ifric_id') asset_ifric_id: string, @Req() req: Request) {
    return this.pdtAssetCacheService.findOne(asset_ifric_id, req);
  }

  @Patch('archive/:company_ifric_id/:asset_ifric_id')
  archive(@Param('company_ifric_id') company_ifric_id: string, @Param('asset_ifric_id') asset_ifric_id: string, @Body() data: {user_email: string}) {
    return this.pdtAssetCacheService.archive(asset_ifric_id, company_ifric_id, data.user_email);
  }

  @Patch('archive-selected-assets/:company_ifric_id')
  archiveSelectedAssets(@Body() data: string[], @Param('company_ifric_id') company_ifric_id: string, @Query('user_email') user_email: string) {
    return this.pdtAssetCacheService.archiveSelectedAssets(data, company_ifric_id, user_email);
  }

  @Patch('unarchive-selected-assets')
  unarchiveSelectedAssets(@Body() data: string[]) {
    return this.pdtAssetCacheService.unarchiveSelectedAssets(data);
  }

  @Patch('unarchive/:asset_ifric_id')
  unArchive(@Param('asset_ifric_id') asset_ifric_id: string) {
    return this.pdtAssetCacheService.unArchive(asset_ifric_id);
  }

  @Patch('update-print-for-assets/:company_ifric_id')
  updatePrintForAssets(@Param('company_ifric_id') company_ifric_id: string, @Body() data: { filter_type: string, filter_value: string[],user_email: string }) {
    return this.pdtAssetCacheService.updatePrintForAssets(company_ifric_id, data.filter_type, data.filter_value, data.user_email);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: UpdatePdtAssetCacheDto) {
    return this.pdtAssetCacheService.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.pdtAssetCacheService.remove(id);
  }
}
