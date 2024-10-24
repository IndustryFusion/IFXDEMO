import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { BindingService } from './binding.service';
import { CreateBindingDto, UpdateBindingDto } from './dto/binding.dto';

@Controller('binding')
export class BindingController {
  constructor(private readonly bindingService: BindingService) {}

  @Post()
  create(@Body() createBindingDto: CreateBindingDto) {
    return this.bindingService.create(createBindingDto);
  }

  @Get('get-company-binding/:company_ifric_id')
  findAll(@Param('company_ifric_id') company_ifric_id: string) {
    return this.bindingService.findAll(company_ifric_id);
  }

  @Get('get-signed-company-by-binding-id/:contract_binding_ifric_id')
  getAllBindingByContractId(@Param('contract_binding_ifric_id') contract_binding_ifric_id: string) {
    return this.bindingService.getAllBindingByContractId(contract_binding_ifric_id);
  }

  @Get(':contract_binding_ifric_id')
  findOne(@Param('contract_binding_ifric_id') contract_binding_ifric_id: string) {
    return this.bindingService.findOne(contract_binding_ifric_id);
  }

  @Patch(':contract_binding_ifric_id')
  update(@Param('contract_binding_ifric_id') contract_binding_ifric_id: string, @Body() updateBindingDto: UpdateBindingDto) {
    return this.bindingService.update(contract_binding_ifric_id, updateBindingDto);
  }

  @Delete('/delete-company-binding/:company_ifric_id')
  removeAll(@Param('company_ifric_id') company_ifric_id: string) {
    return this.bindingService.removeAll(company_ifric_id);
  }

  @Delete(':contract_binding_ifric_id')
  remove(@Param('contract_binding_ifric_id') contract_binding_ifric_id: string) {
    return this.bindingService.remove(contract_binding_ifric_id);
  }
}
