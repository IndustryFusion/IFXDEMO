import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { CompanyService } from './company.service';
import { AuthGuard } from '../auth/auth.guard';
import { Request } from 'express';

@Controller('company')
export class CompanyController {
  constructor(private readonly companyService: CompanyService) {}

  @UseGuards(AuthGuard)
  @Get(':companyName/products-and-models')
  companyProductAndModels(@Param('companyName') companyName: string, @Req() req: Request) {
    return this.companyService.companyProductAndModels(companyName, req);
  }

  @UseGuards(AuthGuard)
  @Get(':company_ifric_id/products/:option/:value/:count')
  companyFilteredProducts(@Param('company_ifric_id') company_ifric_id: string, @Param('option') option: string, @Param('value') value: string, @Param('count') count: string, @Req() req: Request) {
    return this.companyService.companyFilteredProducts(company_ifric_id, option, value, +count, req);
  }

  @UseGuards(AuthGuard)
  @Get('get-manufacturer-products/:current_company_ifric_id/:manufacturer_company_ifric_id/:manufacturer_company_name/:option/:value/:count')
  getProductsByManufacturer(@Param('current_company_ifric_id') current_company_ifric_id: string, @Param('manufacturer_company_ifric_id') manufacturer_company_ifric_id: string, @Param('manufacturer_company_name') manufacturer_company_name: string, @Param('option') option: string, @Param('value') value: string, @Param('count') count: string, @Req() req: Request) {
    return this.companyService.getProductsByManufacturer(current_company_ifric_id, manufacturer_company_ifric_id, manufacturer_company_name, option, value, +count, req);
  }

  @Get('get-asset-and-purchaced-pdt-cache/:company_ifric_id')
  getAssetAndPurchasedPdtCache(@Param('company_ifric_id') company_ifric_id: string) {
    return this.companyService.getAssetAndPurchasedPdtCache(company_ifric_id);
  }

  @Get('get-total-model-product/:company_ifric_id')
  getCompanyTotalModelProduct(@Param('company_ifric_id') company_ifric_id: string) {
    return this.companyService.getCompanyTotalModelProduct(company_ifric_id)
  }

  @Patch('update-is-scorpio-updated/:company_ifric_id')
  updateIsScorpioUpdated(@Param('company_ifric_id') company_ifric_id: string, @Body() data: string[]) {
    return this.companyService.updateIsScorpioUpdated(company_ifric_id, data);
  }

  @Patch('update-is-cache-updated/:company_ifric_id')
  updateIsCacheUpdated(@Param('company_ifric_id') company_ifric_id: string, @Body() data: string[]) {
    return this.companyService.updateIsCacheUpdated(company_ifric_id, data);
  }
}
