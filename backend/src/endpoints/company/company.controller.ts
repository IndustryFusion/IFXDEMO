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

}
