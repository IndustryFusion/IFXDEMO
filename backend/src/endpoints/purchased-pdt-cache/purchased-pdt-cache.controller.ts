import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PurchasedPdtCacheService } from './purchased-pdt-cache.service';
import { CreatePurchasedPdtCacheDto, UpdatePurchasedPdtCacheDto } from './dto/purchased-pdt-cache.dto';

@Controller('purchased-pdt-cache')
export class PurchasedPdtCacheController {
  constructor(private readonly purchasedPdtCacheService: PurchasedPdtCacheService) {}

  @Post('/:company_ifric_id/:asset_ifric_id/:asset_cert_valid')
  create(@Param('company_ifric_id') company_ifric_id: string, @Param('asset_ifric_id') asset_ifric_id: string, @Param('asset_cert_valid') asset_cert_valid: string, @Body() data: { user_email: string }) {
    return this.purchasedPdtCacheService.create(company_ifric_id, asset_ifric_id, asset_cert_valid === "true" ? true : false, data.user_email);
  }

  @Get(":company_ifric_id")
  findAll(@Param('company_ifric_id') company_ifric_id: string) {
    return this.purchasedPdtCacheService.findAll(company_ifric_id);
  }
}
