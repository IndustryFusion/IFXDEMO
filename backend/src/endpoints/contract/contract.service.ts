import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateContractDto, UpdateContractDto } from './dto/contract.dto';
import axios from 'axios';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Contract } from '../schemas/contract.schema';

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
        throw new Error("Contract Name already exist");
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
        created_user: data.meta_data.created_user,
        last_updated_at: new Date(data.meta_data.last_updated_at)}
      });

      await contractData.save();
      return { status: 201, message: 'contract created successfully', contract_ifric_id };
    } catch(err) {
      throw new InternalServerErrorException(`Failed to create contract: ${err.message}`);
    }
  }

  async findAll(company_ifric_id: string) {
    try {
      return await this.contractModel.find({data_consumer_company_ifric_id: company_ifric_id}).sort({"meta_data.created_at": -1});
    } catch(err) {
      throw new NotFoundException(`Failed to fetch all contracts: ${err.message}`);
    }
  }

  async findOne(contract_ifric_id: string) {
    try {
      return await this.contractModel.find({contract_ifric_id});
    } catch(err) {
      throw new NotFoundException(`Failed to fetch ${contract_ifric_id} contract: ${err.message}`);
    }
  }

  async findByRecord(_id: string) {
    try {
      return await this.contractModel.find({_id});
    } catch(err) {
      throw new NotFoundException(`Failed to fetch ${_id} contract: ${err.message}`);
    }
  }

  async findByType(contract_type: string) {
    try {
      return await this.contractModel.find({contract_type});
    } catch(err) {
      throw new NotFoundException(`Failed to fetch contract by type ${contract_type}: ${err.message}`);
    }
  }

  async findByAssetType(asset_type: string) {
    try {
      return await this.contractModel.find({asset_type});
    } catch(err) {
      throw new NotFoundException(`Failed to fetch contract by type ${asset_type}: ${err.message}`);
    }
  }

  async update(contract_ifric_id: string, data: UpdateContractDto) {
    try {
      if(data.contract_name) {
        const checkAvailableContract = await this.contractModel.find({ contract_name: data.contract_name })
        if(checkAvailableContract.length) {
          throw new Error("Contract Name already exist");
        }
      }
      
      return await this.contractModel.findOneAndUpdate({contract_ifric_id}, data, { new: true });
    } catch(err) {
      throw new InternalServerErrorException(`Failed to update contract: ${err.message}`);
    }
  }

  async remove(contract_ifric_id: string) {
    try {
      return await this.contractModel.deleteOne({contract_ifric_id});
    } catch(err) {
      throw new InternalServerErrorException(`Failed to delete contract: ${err.message}`);
    }
  }

  async removeAll(company_ifric_id: string) {
    try {
      return await this.contractModel.deleteMany({data_consumer_company_ifric_id: company_ifric_id});
    } catch(err) {
      throw new InternalServerErrorException(`Failed to delete contract: ${err.message}`);
    }
  }
}
