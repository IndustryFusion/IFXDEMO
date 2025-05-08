import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { BindingService } from './binding.service';
import { CreateBindingDto, UpdateBindingDto } from './dto/binding.dto';
import { ApiBody } from '@nestjs/swagger';
@Controller('binding')
export class BindingController {
  constructor(private readonly bindingService: BindingService) {}

  @Post()
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        asset_ifric_id: { type: 'string', example: '12345-ASSET-ID' },
        provider_company_name: { type: 'string', example: 'Provider Corporation' },
        data_consumer_company_ifric_id: { type: 'string', example: '67890-CONSUMER-ID' },
        data_provider_company_ifric_id: { type: 'string', example: '54321-PROVIDER-ID' },
        contract_binding_valid_till: { type: 'string', format: 'date-time', example: '2026-12-31T23:59:59Z' },
        asset_certificate_data: { type: 'string', example: 'Asset Certificate Base64 String' },
        provider_company_certificate_data: { type: 'string', example: 'Provider Certificate Base64 String' },
        contract_ifric_id: { type: 'string', example: 'CONTRACT-12345' },
        binding_datetime_string: { type: 'string', format: 'date-time', example: '2024-12-16T10:30:00Z', nullable: true },
        meta_data: {
          type: 'object',
          additionalProperties: true,
          example: { key1: 'value1', key2: 'value2' },
          nullable: true,
        },
      },
    },
  })
  create(@Body() createBindingDto: CreateBindingDto) {
    return this.bindingService.create(createBindingDto);
  }

  @Patch()
  patch(@Body() updateBindingDto: UpdateBindingDto) {
    return this.bindingService.patch(updateBindingDto);
  }

  @Get('get-company-binding/:company_ifric_id')
  findAll(@Param('company_ifric_id') company_ifric_id: string) {
    return this.bindingService.findAll(company_ifric_id);
  }

  @Get('get-consumer-company-binding/:company_ifric_id')
  findAllByConsumer(@Param('company_ifric_id') company_ifric_id: string) {
    return this.bindingService.findAllByConsumer(company_ifric_id);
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
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        contract_binding_ifric_id: { type: 'string', example: 'BINDING-12345', nullable: true },
        asset_ifric_id: { type: 'string', example: '12345-ASSET-ID', nullable: true },
        provider_company_name: { type: 'string', example: 'Provider Corporation', nullable: true },
        data_provider_company_ifric_id: { type: 'string', example: '54321-PROVIDER-ID', nullable: true },
        contract_binding_valid_till: { type: 'string', format: 'date-time', example: '2026-12-31T23:59:59Z', nullable: true },
        asset_certificate_data: { type: 'string', example: 'Asset Certificate Base64 String', nullable: true },
        provider_company_certificate_data: { type: 'string', example: 'Provider Certificate Base64 String', nullable: true },
        meta_data: {
          type: 'object',
          additionalProperties: true,
          example: { key1: 'value1', key2: 'value2' },
          nullable: true,
        },
      },
    },
  })  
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
