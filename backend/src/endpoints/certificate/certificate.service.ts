import { Injectable, UnauthorizedException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import axios from 'axios';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Certificate } from '../schemas/certificate.schema';
import { Request } from 'express';

@Injectable()
export class CertificateService {
  constructor(
    @InjectModel(Certificate.name)
    private certificateModel: Model<Certificate>,
  ) {}
  private readonly icidUrl = process.env.ICID_SERVICE_BACKEND_URL;
  private readonly ifricRegistryUrl = process.env.IFRIC_REGISTRY_BACKEND_URL;

  async generateAssetCertificate(asset_ifric_id: string, expiry: Date) {
    try {
      
      // create a new certificate if it is expired
      const response = await axios.post(`${this.icidUrl}/certificate/create-asset-certificate`,{
        asset_ifric_id,
        expiry
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      const certificate_data = response.data;
      console.log('certificate_data ',certificate_data);
      const certificateValue = new this.certificateModel({
        created_on: new Date(),
        expiry_on: new Date(expiry),
        certificate_data: JSON.stringify(certificate_data),
        asset_ifric_id
      })

      await certificateValue.save();
      return {
        success: true,
        status: 201,
        message: 'Certificate created successfully'
      }
      
    } catch(err) {
      throw new InternalServerErrorException(`Failed to generate asset certificate: ${err.message}`);
    }
  }

  async getAssetCertificate(asset_ifric_id: string, company_ifric_id: string, req: Request) {
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      // check whether the company id is the manufacturer of the asset
      const getCompanyAssetData = await axios.get(`${this.ifricRegistryUrl}/auth/get-company-assets-by-asset/${asset_ifric_id}`, {headers: registryHeaders});
      if(getCompanyAssetData.data.company_ifric_id !== company_ifric_id)
      {
        // check whether the company id is the owner or manufacturer of the asset
        const getCompanyTwinData = await axios.get(`${this.ifricRegistryUrl}/auth/get-company-twin-by-asset/${asset_ifric_id}`, {headers: registryHeaders});
        if(!getCompanyTwinData.data.length && getCompanyTwinData.data.owner_company_id !== company_ifric_id) {
          return {
            "success": false,
            "status": 422,
            "message": "Company Id is not the owner or manufacturer, of the given asset id"
          }
        }
      }
      // check whether the last created certificate is valid or expired or not
      const companyCertificates = await axios.get(`${this.ifricRegistryUrl}/certificate/get-company-certificate/${company_ifric_id}`, {headers: registryHeaders});
      //const lastCertificate = await this.certificateModel.find({asset_ifric_id}).sort({ created_on: -1 }).limit(1); 
      if(companyCertificates.data.length > 0) {
        const verifyLastCertificate = await axios.post(`${this.ifricRegistryUrl}/certificate/verify-company-certificate`,{
          certificate_data: companyCertificates.data[0].certificate_data,
          company_ifric_id: company_ifric_id,
        }, {
          headers: registryHeaders
        });
        if(verifyLastCertificate.data.valid) {
          const certAssetReponse = await this.certificateModel.find({asset_ifric_id}).sort({expiry_on:-1, created_on:-1});
          return certAssetReponse;
        } else {
          return {
            success: false,
            status: 400,
            message: 'The Company certificate is expired. Please certify to access asset'
          };
        }
      } else { 
        return {
          success: false,
          status: 400,
          message: 'No Company Certificate found. Please create one'
        };
      }
    } catch(err) {
      if(err.response.status == 401) {
        throw new UnauthorizedException();
      }
      throw new NotFoundException(`Failed to fetch asset certificate: ${err.message}`);
    }
  }

  async verifyAssetCertificate(asset_ifric_id: string, certificate_data: string) {
    try {
      return await axios.post(`${this.icidUrl}/certificate/verify-company-certificate`,{
        asset_ifric_id,
        certificate_data
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
    } catch(err) {
      throw new InternalServerErrorException(`Failed to verify asset certificate: ${err.message}`);
    }
  }
}
