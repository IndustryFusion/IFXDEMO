import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CertificateService } from './certificate.service';
import { CreateAssetCertificateDto, GetAssetCertificateDto } from './dto/create-certificate.dto';
import { AssetService } from '../asset/asset.service';


@Controller('certificate')
export class CertificateController {
  constructor(private readonly certificateService: CertificateService) {}

  @Post('create-asset-certificate')
  async generateAssetCertificate(@Body() data: CreateAssetCertificateDto) {
    try {
      return await this.certificateService.generateAssetCertificate(data.asset_ifric_id, new Date(data.expiry));
    } catch(err) {
      return { 
        success: false, 
        status: err?.response?.status,
        message: 'Failed to generate certificate',
        error: err.message
      };
    }
  }

  @Post('verify-asset-certificate')
  async verifyAssetCertificate(@Body() data: {asset_ifric_id: string; certificate_data: string;}) {
    try {
      const response = await this.certificateService.verifyAssetCertificate(data.asset_ifric_id, data.certificate_data);
      return response.data;  
    } catch(err) {
      return { 
        success: false, 
        status: err?.response?.status,
        message: 'Failed to fetch certificate',
        error: err.message
      };
    }
  }

  @Get('get-asset-certificate') 
  async getAssetCertificate(@Query('asset_ifric_id') asset_ifric_id: string, @Query('company_ifric_id') company_ifric_id: string) {
    try {
      return await this.certificateService.getAssetCertificate(asset_ifric_id, company_ifric_id);
    } catch(err) {
      return { 
        success: false, 
        status: err?.response?.status,
        message: 'Failed to fetch certificate',
        error: err.message
      };
    }
  }
}
