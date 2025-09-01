import { Injectable, UnauthorizedException, InternalServerErrorException, NotFoundException, forwardRef, Inject } from '@nestjs/common';
import axios from 'axios';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Certificate } from '../schemas/certificate.schema';
import { Request } from 'express';
import { HttpException, HttpStatus } from '@nestjs/common';
import { PdtAssetCacheService } from '../pdt-asset-cache/pdt-asset-cache.service';

@Injectable()
export class CertificateService {
  constructor(
    @Inject(forwardRef(() => PdtAssetCacheService)) 
    private readonly pdtAssetCacheService: PdtAssetCacheService,
    @InjectModel(Certificate.name)
    private certificateModel: Model<Certificate>
  ) {}
  private readonly icidUrl = process.env.ICID_SERVICE_BACKEND_URL;
  private readonly ifricRegistryUrl = process.env.IFRIC_REGISTRY_BACKEND_URL;

  async generateAssetCertificate(asset_ifric_id: string, expiry: Date, req: Request, privateKey: string) {
    try {
      
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      // check whether the company id is the manufacturer of the asset
      const getCompanyAssetData = await axios.get(`${this.ifricRegistryUrl}/auth/get-company-assets-by-asset/${asset_ifric_id}`, {headers: registryHeaders});
      if(!getCompanyAssetData.data.company_ifric_id) {
        throw new HttpException("Company Id is not the manufacturer of the given asset id", HttpStatus.UNPROCESSABLE_ENTITY);
      }
      const company_ifric_id = getCompanyAssetData.data.company_ifric_id;
      
      const getCompanyCert = await axios.get(`${this.ifricRegistryUrl}/certificate/get-company-certificate/${company_ifric_id}`, {headers: registryHeaders});
      if(getCompanyCert.data.length === 0) {
        throw new HttpException('No Company Certificate found. Please create one', HttpStatus.BAD_REQUEST);
      }
            
      const companyData = await axios.get(`${this.ifricRegistryUrl}/auth/get-company-details/${company_ifric_id}`,{headers: registryHeaders});
      if(!(companyData.data.length)) {
        throw new HttpException("No company found with the provided ID", HttpStatus.NOT_FOUND);
      }
      // create a new certificate if it is expired
      const response = await axios.post(`${this.icidUrl}/certificate/create-asset-certificate`,{
        asset_ifric_id,
        expiry,
        holderDid: getCompanyCert.data[0].hedera_did_id,
        location: companyData.data[0]['country'],
        status: "active",
        privateKey,
        subAccountId: getCompanyCert.data[0].hedera_account_id,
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
        certificate_data: JSON.stringify(certificate_data.vc),
        asset_ifric_id,
        vc_id: certificate_data.vcId,
        topic_id: certificate_data.topicId,
        sequence_number: certificate_data.sequenceNumber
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

  async generateBatchAssetCertificates(assetIds: string[], expiry: Date, req: Request, privateKey: string) {
    try {
      const expiry = new Date();
      expiry.setFullYear(expiry.getFullYear() + 5);
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      
      // check whether the company id is the manufacturer of the asset
      const getCompanyAssetData = await axios.get(`${this.ifricRegistryUrl}/auth/get-company-assets-by-asset/${assetIds[0]}`, {headers: registryHeaders});
      if(!getCompanyAssetData.data.company_ifric_id) {
        throw new HttpException("Company Id is not the manufacturer of the given asset id", HttpStatus.UNPROCESSABLE_ENTITY);
      }
      const company_ifric_id = getCompanyAssetData.data.company_ifric_id;
      
      const getCompanyCert = await axios.get(`${this.ifricRegistryUrl}/certificate/get-company-certificate/${company_ifric_id}`, {headers: registryHeaders});
      if(getCompanyCert.data.length === 0) {
        throw new HttpException('No Company Certificate found. Please create one', HttpStatus.BAD_REQUEST);
      }

      const companyData = await axios.get(`${this.ifricRegistryUrl}/auth/get-company-details/${company_ifric_id}`,{headers: registryHeaders});
      if(!(companyData.data.length)) {
        throw new HttpException("No company found with the provided ID", HttpStatus.NOT_FOUND);
      }

      const records: Record<string, any>[] = assetIds.map(assetId => ({
        twinUrn: assetId,
        status: "active"
      }));
      // create a new certificate if it is expired
      const response = await axios.post(`${this.icidUrl}/certificate/create-batch-asset-certificate`,{
        assetIds: records,
        expiry,
        location: companyData.data[0]['country'],
        holderDid: getCompanyCert.data[0].hedera_did_id,
        privateKey: privateKey,
        subAccountId: getCompanyCert.data[0].hedera_account_id,
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if(response.data.results.length) {
        for(let value of response.data.results) {
          const certificateValue = new this.certificateModel({
            created_on: new Date(),
            expiry_on: new Date(expiry),
            certificate_data: JSON.stringify(value.vc),
            asset_ifric_id: value.twinUrn,
            vc_id: value.vcId,
            topic_id: value.topicId,
            sequence_number: value.sequenceNumber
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
          company_ifric_id
        }, {
          headers: registryHeaders
        });
        if(verifyLastCertificate.data) {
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
      // const certificateData = await this.certificateModel.aggregate([
      //   { $match: { asset_ifric_id: { $in: assetIds } } },  // Match asset_ifric_id list
      //   { $sort: { expiry_on: -1, created_on: -1 } },       // Sort by latest expiry and creation date
      //   { $group: { 
      //       _id: "$asset_ifric_id",                         // Group by asset_ifric_id
      //       certificate_data: { $first: "$certificate_data" } // Pick the latest certificate_data
      //   } }
      // ]);
      // const assetCertificateData = assetIds.map(assetId => {
      //   const certificate = certificateData.find(c => c._id === assetId);
      //   return {
      //     asset_ifric_id: assetId,
      //     certificate_data: certificate ? certificate.certificate_data : null
      //   }
      // })

      const response = await axios.post(`${this.icidUrl}/certificate/verify-all-asset-certificate`, 
        assetIds,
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

  async generateBatchWiseAssetCertificates(company_ifric_id: string, assetIds: string[], user_email: string, req: Request, privateKey: string) {
    const startTime = new Date();
    try {
      const registryHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': req.headers['authorization']
      };
      
      // check whether the user is admin for DPP
      const getUserDetails = await axios.get(`${this.ifricRegistryUrl}/auth/get-user-details`,{
        params: {
          user_email,
          company_ifric_id
        }, 
        headers: registryHeaders
      })
  
      if(getUserDetails.data.length > 0) {
        const getProductDetails = await axios.get(`${this.ifricRegistryUrl}/auth/get-user-specific-product-access`,{
          params: {
            product_name: 'IFX Platform',
            user_id: getUserDetails.data[0]._id
          },
          headers: registryHeaders
        });
  
        if(getProductDetails.data.length) {
          const userProductAccessGroup = await axios.get(`${this.ifricRegistryUrl}/auth/get-access-group/${getProductDetails.data[0].access_group_id}`, {headers: registryHeaders});
          if(userProductAccessGroup.data && userProductAccessGroup.data.group_name !== 'admin') {
            throw new HttpException("User is not admin for DPP to have access to create certificate", HttpStatus.FORBIDDEN);
          }
        } else {
          throw new HttpException("User is not admin for DPP to have access to create certificate", HttpStatus.FORBIDDEN);
        }
      } else {
        throw new HttpException("No user found with the provided mailId", HttpStatus.NOT_FOUND);
      }

      const expiry = new Date();
      expiry.setFullYear(expiry.getFullYear() + 5);

      await this.generateBatchAssetCertificates(assetIds, expiry, req, privateKey);

      // update the asset cert for cached asset
      await this.pdtAssetCacheService.updateBatchCachedAssetCertficate(assetIds, true);
      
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

  async verifyAssetCertificate(asset_ifric_id: string) {
    try {
      const assetCertificateData = await this.certificateModel.find({asset_ifric_id}).sort({expiry_on:-1, created_on:-1});
      return await axios.post(`${this.icidUrl}/certificate/verify-asset-certificate`,{
        sequence_number: String(assetCertificateData[0].sequence_number)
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

  async fetchAssetCertificateAndVerify(asset_ifric_id: string, req: Request) {
    try {
      let asset_cert_valid = false;
      const assetCertificateData = await this.certificateModel.find({asset_ifric_id}).sort({expiry_on:-1, created_on:-1});
      if (assetCertificateData && assetCertificateData.length) {
        const response = await this.verifyAssetCertificate(asset_ifric_id);
        asset_cert_valid = response.data
      }
      return { status: 200, asset_cert_valid };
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
