import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ContractService } from './contract.service';
import { CreateContractDto, UpdateContractDto } from './dto/contract.dto';
import { ApiBody } from '@nestjs/swagger';
@Controller('contract')
export class ContractController {
  constructor(private readonly contractService: ContractService) {}

  @Post()
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        asset_type: { type: 'string', example: 'Real Estate' },
        contract_name: { type: 'string', example: 'Lease Agreement' },
        consumer_company_name: { type: 'string', example: 'Acme Corporation' },
        data_consumer_company_ifric_id: { type: 'string', example: '12345-IFRIC-ID' },
        contract_type: { type: 'string', example: 'Business Contract' },
        contract_clauses: {
          type: 'array',
          items: { type: 'string', example: 'Clause 1: Confidentiality' },
        },
        data_type: {
          type: 'array',
          items: { type: 'string', example: 'Financial Data' },
        },
        interval: { type: 'integer', example: 30 },
        contract_valid_till: { type: 'string', format: 'date-time', example: '2025-12-31T23:59:59Z' },
        asset_properties: {
          type: 'array',
          items: { type: 'string', example: 'Location: Downtown' },
        },
        consumer_company_certificate_data: {
          type: 'string',
          example: 'Certificate Data as Base64 String',
        },
        contract_datetime_string: {
          type: 'string',
          format: 'date-time',
          example: '2024-12-16T12:00:00Z',
          nullable: true,
        },
        meta_data: {
          type: 'object',
          additionalProperties: true,
          example: { key1: 'value1', key2: 'value2' },
          nullable: true,
        },
      },
      required: [
        'asset_type',
        'contract_name',
        'consumer_company_name',
        'data_consumer_company_ifric_id',
        'contract_type',
        'contract_clauses',
        'data_type',
        'interval',
        'contract_valid_till',
        'asset_properties',
        'consumer_company_certificate_data',
      ],
    },
  })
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
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        contract_ifric_id: { type: 'string', example: '12345-CONTRACT-ID', nullable: true },
        asset_type: { type: 'string', example: 'Real Estate', nullable: true },
        contract_name: { type: 'string', example: 'Updated Lease Agreement', nullable: true },
        consumer_company_name: { type: 'string', example: 'Acme Corporation', nullable: true },
        data_consumer_company_ifric_id: { type: 'string', example: '67890-IFRIC-ID', nullable: true },
        contract_type: { type: 'string', example: 'Updated Business Contract', nullable: true },
        contract_clauses: {
          type: 'array',
          items: { type: 'string', example: 'Updated Clause 1: Data Sharing' },
          nullable: true,
        },
        data_type: {
          type: 'array',
          items: { type: 'string', example: 'Updated Financial Data' },
          nullable: true,
        },
        interval: { type: 'integer', example: 60, nullable: true },
        contract_valid_till: { type: 'string', format: 'date-time', example: '2026-12-31T23:59:59Z', nullable: true },
        asset_properties: {
          type: 'array',
          items: { type: 'string', example: 'Updated Location: Suburbs' },
          nullable: true,
        },
        consumer_company_certificate_data: {
          type: 'string',
          example: 'Updated Certificate Data as Base64 String',
          nullable: true,
        },
        meta_data: {
          type: 'object',
          additionalProperties: true,
          example: { key1: 'updatedValue1', key2: 'updatedValue2' },
          nullable: true,
        },
      },
    },
  })  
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
