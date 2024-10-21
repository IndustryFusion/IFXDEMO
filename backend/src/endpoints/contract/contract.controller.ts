import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ContractService } from './contract.service';
import { CreateContractDto, UpdateContractDto } from './dto/contract.dto';

@Controller('contract')
export class ContractController {
  constructor(private readonly contractService: ContractService) {}

  @Post()
  create(@Body() createContractDto: CreateContractDto) {
    return this.contractService.create(createContractDto);
  }

  @Get('get-company-contract/:company_ifric_id')
  findAll(@Param('company_ifric_id') company_ifric_id: string) {
    return this.contractService.findAll(company_ifric_id);
  }

  @Get('get-contract-by-type/:contract_type')
  findByType(@Param('contract_type') contract_type: string) {
    return this.contractService.findByType(atob(contract_type));
  }

  @Get('get-contract-by-asset-type/:contract_type')
  findByAssetType(@Param('contract_type') contract_type: string) {
    return this.contractService.findByAssetType(atob(contract_type));
  }

  @Get(':contract_ifric_id')
  findOne(@Param('contract_ifric_id') contract_ifric_id: string) {
    return this.contractService.findOne(contract_ifric_id);
  }

  @Get('get-contract-by-record/:contract_id')
  findByRecord(@Param('contract_id') contract_id: string) {
    return this.contractService.findByRecord(contract_id);
  }

  @Patch(':contract_ifric_id')
  update(@Param('contract_ifric_id') contract_ifric_id: string, @Body() updateContractDto: UpdateContractDto) {
    return this.contractService.update(contract_ifric_id, updateContractDto);
  }

  @Delete('delete-company-contract/:company_ifric_id')
  removeAll(@Param('company_ifric_id') company_ifric_id: string) {
    return this.contractService.removeAll(company_ifric_id);
  }

  @Delete(':contract_ifric_id')
  remove(@Param('contract_ifric_id') contract_ifric_id: string) {
    return this.contractService.remove(contract_ifric_id);
  }
}
