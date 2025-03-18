import { Injectable, UnauthorizedException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import axios from 'axios';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Certificate } from '../schemas/certificate.schema';
import { Request } from 'express';
import { HttpException, HttpStatus } from '@nestjs/common';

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
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async generateBatchAssetCertificates(assetIds: string[], expiry: Date) {
    try {
      const expiry = new Date();
      expiry.setFullYear(expiry.getFullYear() + 5);
      // create a new certificate if it is expired
      const response = await axios.post(`${this.icidUrl}/certificate/create-batch-asset-certificate`,{
        assetIds,
        expiry
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      console.log("response from icid ",response.data.length)
      if(response.data.length) {
        for(let value of response.data) {
          const certificateValue = new this.certificateModel({
            created_on: new Date(),
            expiry_on: new Date(expiry),
            certificate_data: JSON.stringify(value.certificate_data),
            asset_ifric_id: value.asset_ifric_id
          })
          await certificateValue.save();
        }
      }
      return { status: 201, message: "Batch asset certificate created successfully."}
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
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
          throw new HttpException("Company Id is not the owner or manufacturer, of the given asset id", HttpStatus.UNPROCESSABLE_ENTITY);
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
          throw new HttpException('The Company certificate is expired. Please certify to access asset', HttpStatus.BAD_REQUEST);
        }
      } else { 
        throw new HttpException('No Company Certificate found. Please create one', HttpStatus.BAD_REQUEST);
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async verifyAllAssetCertificate(data: { company_id: string, asset_ifric_id: string }[]) {
    try {
      const assetIds = data.map(data => data.asset_ifric_id);
      const certificateData = await this.certificateModel.aggregate([
        { $match: { asset_ifric_id: { $in: assetIds } } },  // Match asset_ifric_id list
        { $sort: { expiry_on: -1, created_on: -1 } },       // Sort by latest expiry and creation date
        { $group: { 
            _id: "$asset_ifric_id",                         // Group by asset_ifric_id
            certificate_data: { $first: "$certificate_data" } // Pick the latest certificate_data
        } }
      ]);
      const assetCertificateData = assetIds.map(assetId => {
        const certificate = certificateData.find(c => c._id === assetId);
        return {
          asset_ifric_id: assetId,
          certificate_data: certificate ? certificate.certificate_data : null
        }
      })

      const response = await axios.post(`${this.icidUrl}/certificate/verify-all-asset-certificate`, 
        assetCertificateData,
        {
          headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      return response.data;
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getCompanyCertificate(company_ifric_id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.ifricRegistryUrl}/certificate/get-company-certificate/${company_ifric_id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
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
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }
}
