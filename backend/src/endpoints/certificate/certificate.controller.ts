import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Req, UseGuards } from '@nestjs/common';
import { CertificateService } from './certificate.service';
import { CreateAssetCertificateDto, GetAssetCertificateDto } from './dto/create-certificate.dto';
import { AssetService } from '../asset/asset.service';
import { Request } from 'express';
import { ApiBody } from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard';

@Controller('certificate')
export class CertificateController {
  constructor(private readonly certificateService: CertificateService) {}

  @Post('create-asset-certificate')
  @ApiBody({
    description: 'Create Asset Certificate details',
    required: true,
    schema: {
      type: 'object',
      properties: {
        asset_ifric_id: {
          type: 'string',
          example: 'A123456789',
        },
        expiry: {
          type: 'string',
          format: 'date-time',
          example: '2025-12-31T23:59:59.999Z',
        },
      },
      required: ['asset_ifric_id', 'expiry'],
    },
  })  
  async generateAssetCertificate(@Body() data: CreateAssetCertificateDto, @Req() req: Request) {
    try {
      return await this.certificateService.generateAssetCertificate(data.asset_ifric_id, new Date(data.expiry), req, data.privateKey);
    } catch(err) {
      throw err;
    }
  }

  @Post('create-batch-asset-certificate')
  @ApiBody({
    description: 'Create Asset Certificate details',
    required: true,
    schema: {
      type: 'array',
      items: {
        type: 'string',
        example: 'A123456789',
      }
    },
  })  
  async generateBatchAssetCertificates(@Body() data: {assetIds: string[], expiry: Date, privateKey?: string}, @Req() req: Request) {
    try {
      return await this.certificateService.generateBatchAssetCertificates(data.assetIds, data.expiry, req, data.privateKey);
    } catch(err) {
      throw err;
    }
  }

  @Post('verify-asset-certificate')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        asset_ifric_id: { 
          type: 'string', 
          description: 'Unique identifier for the asset',
          example: 'IFRIC12345'
        },
        certificate_data: { 
          type: 'string', 
          description: 'Certificate data to be verified',
          example: 'base64encodedcertificatestring'
        }
      },
      required: ['asset_ifric_id', 'certificate_data']
    }
  })    
  async verifyAssetCertificate(@Body() data: {asset_ifric_id: string; certificate_data: string;}) {
    try {
      const response = await this.certificateService.verifyAssetCertificate(data.asset_ifric_id);
      return response.data;  
    } catch(err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Get('get-asset-certificate') 
  async getAssetCertificate(@Query('asset_ifric_id') asset_ifric_id: string, @Query('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    try {
      return await this.certificateService.getAssetCertificate(asset_ifric_id, company_ifric_id, req);
    } catch(err) {
      throw err;
    }
  }

  @Post('verify-all-asset-certificate') 
  async verifyAllAssetCertificate(@Body() data: { company_id: string, asset_ifric_id: string }[]) {
    try {
      return await this.certificateService.verifyAllAssetCertificate(data);
    } catch(err) {
      throw err;
    }
  }

  @UseGuards(AuthGuard)
  @Get('get-company-certificate/:company_ifric_id')
  async getCompanyCertificate(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    try {
      return await this.certificateService.getCompanyCertificate(company_ifric_id, req);
    } catch(err) {
      throw err;
    }
  }
}
