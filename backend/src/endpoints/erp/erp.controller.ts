

import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  NotFoundException,
  Patch,
} from '@nestjs/common';
import { ErpService } from './erp.service';
import { CreateErpDto } from '../erp/dto/erp.dto';

@Controller('erp')
export class ErpController {
  constructor(private readonly erpService: ErpService) {}

  @Post()
  async create(@Body() createErpDto: CreateErpDto) {
    return this.erpService.create(createErpDto);
  }

  @Get(':companyID')
  async findByCompanyID(@Param('companyID') companyID: string) {
    return this.erpService.findByCompanyID(companyID);
  }

  @Patch(':companyID')
  async updateByCompanyID(
    @Param('companyID') companyID: string,
    @Body() updateErpDto: CreateErpDto,
  ) {
    return this.erpService.updateByCompanyID(companyID, updateErpDto);
  }
}
