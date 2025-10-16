import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateContractDto, UpdateContractDto } from './dto/contract.dto';
import axios from 'axios';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Contract } from '../schemas/contract.schema';
import { HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class ContractService {
  constructor(
    @InjectModel(Contract.name)
    private contractModel: Model<Contract>,
  ) {}
  private readonly icidUrl = process.env.ICID_SERVICE_BACKEND_URL;

  async create(data: CreateContractDto) {
    try {
      const checkAvailableContract = await this.contractModel.find({ contract_name: data.contract_name })
      if(checkAvailableContract.length) {
        throw new HttpException("Contract Name already exist", HttpStatus.CONFLICT);
      }
      const response = await axios.post(`${this.icidUrl}/contract`, {
        data_consumer_company_ifric_id: data.data_consumer_company_ifric_id,
        contract_datetime_string: data.contract_datetime_string
      });

      const contract_ifric_id = response.data.urn_id;
      const contractData = new this.contractModel({
        asset_type: data.asset_type,
        contract_name: data.contract_name,
        consumer_company_name: data.consumer_company_name,
        data_consumer_company_ifric_id: data.data_consumer_company_ifric_id,
        contract_type: data.contract_type,
        contract_clauses: data.contract_clauses,
        data_type: data.data_type,
        interval: data.interval,
        contract_valid_till: new Date(data.contract_valid_till),
        asset_properties: data.asset_properties,
        consumer_company_certificate_data: data.consumer_company_certificate_data,
        contract_ifric_id,
        meta_data:{
        created_at: new Date(data.meta_data.create_at),
        created_by: data.meta_data.created_user,
        updated_at: new Date(data.meta_data.last_updated_at),
        updated_by: ""}
      });

      await contractData.save();
      return { status: 201, message: 'contract created successfully', contract_ifric_id };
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

  async findAll(company_ifric_id: string) {
    try {
      return await this.contractModel.find({data_consumer_company_ifric_id: company_ifric_id}).sort({"meta_data.created_at": -1});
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

  async findOne(contract_ifric_id: string) {
    try {
      return await this.contractModel.find({contract_ifric_id});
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

  async findByRecord(_id: string) {
    try {
      return await this.contractModel.find({_id});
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

  async findByType(contract_type: string) {
    try {
      return await this.contractModel.find({contract_type});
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

  async findByAssetType(asset_type: string) {
    try {
      return await this.contractModel.find({asset_type});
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

  async update(contract_ifric_id: string, data: UpdateContractDto) {
    try {
      if(data.contract_name) {
        const checkAvailableContract = await this.contractModel.find({ contract_name: data.contract_name })
        if(checkAvailableContract.length) {
          throw new HttpException("Contract Name already exist", HttpStatus.CONFLICT);
        }
      }
      
      return await this.contractModel.findOneAndUpdate({contract_ifric_id}, data, { new: true });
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

  async remove(contract_ifric_id: string) {
    try {
      return await this.contractModel.deleteOne({contract_ifric_id});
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

  async removeAll(company_ifric_id: string) {
    try {
      return await this.contractModel.deleteMany({data_consumer_company_ifric_id: company_ifric_id});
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
