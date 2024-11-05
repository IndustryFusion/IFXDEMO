import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateBindingDto, UpdateBindingDto } from './dto/binding.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Binding } from '../schemas/binding.schema';
import axios from 'axios';
import { Contract } from '../schemas/contract.schema';

@Injectable()
export class BindingService {
  constructor(
    @InjectModel(Binding.name)
    private bindingModel: Model<Binding>,
    @InjectModel(Contract.name)
    private contractModel: Model<Contract>
  ) {}
  private readonly icidUrl = process.env.ICID_SERVICE_BACKEND_URL;

  async create(data: CreateBindingDto) {
    try {
      const response = await axios.post(`${this.icidUrl}/contract/binding`, {
        data_consumer_company_ifric_id: data.data_consumer_company_ifric_id,
        data_provider_company_ifric_id: data.data_provider_company_ifric_id,
        binding_datetime_string: data.binding_datetime_string
      });
      const binding_ifric_id = response.data.urn_id;

      const contractData = await this.contractModel.find({contract_ifric_id: data.contract_ifric_id});
      if(!contractData.length) {
        throw new Error("No contract found with the provided consumer company ifric id");
      }

      const checkResponse = await this.bindingModel.find({asset_ifric_id: data.asset_ifric_id, contract_id: contractData[0]._id})
      if(checkResponse.length) {
        return {
          status: 409,
          message: "Binding for selected asset already exist for the selected contract"
        }
      } 
      
      const bindingData = new this.bindingModel({
        contract_id: contractData[0]._id,
        contract_binding_ifric_id: binding_ifric_id,
        asset_ifric_id: data.asset_ifric_id,
        provider_company_name: data.provider_company_name,
        data_provider_company_ifric_id: data.data_provider_company_ifric_id,
        contract_binding_valid_till: new Date(data.contract_binding_valid_till),
        asset_certificate_data: data.asset_certificate_data,
        provider_company_certificate_data: data.provider_company_certificate_data,
        meta_data:{
          created_at: new Date(data.meta_data.create_at),
          created_user: data.meta_data.created_user,
          last_updated_at: new Date(data.meta_data.last_updated_at)}
      });

      await bindingData.save();
      return { status: 201, message: 'binding created successfully', binding_ifric_id };
    } catch(err) {
      throw new InternalServerErrorException(`Failed to create contract: ${err.message}`);
    }
  }

  async findAll(company_ifric_id: string) {
    try {
      return await this.bindingModel.find({data_provider_company_ifric_id: company_ifric_id}).sort({"meta_data.created_at": -1});
    } catch(err) {
      throw new InternalServerErrorException(`Failed to find all binding: ${err.message}`);
    }
  }

  async findOne(contract_binding_ifric_id: string) {
    try {
      return await this.bindingModel.find({contract_binding_ifric_id})
    } catch(err) {
      throw new InternalServerErrorException(`Failed to fetch ${contract_binding_ifric_id} binding: ${err.message}`);
    }
  }

  async getAllBindingByContractId(contract_binding_ifric_id: string) {
    try {
      const bindingResponse = await this.bindingModel.find({contract_binding_ifric_id});
      if(bindingResponse.length) {
        const response = await this.bindingModel.find({contract_id: bindingResponse[0].contract_id});
        return response;
      } else {
        return [];
      }
    } catch(err) {
      throw new InternalServerErrorException(`Failed to fetch ${contract_binding_ifric_id} binding: ${err.message}`);
    }
  }

  async update(contract_binding_ifric_id: string, data: UpdateBindingDto) {
    try {
      return await this.bindingModel.findOneAndUpdate({contract_binding_ifric_id}, data, { new: true });
    } catch(err) {
      throw new InternalServerErrorException(`Failed to update binding: ${err.message}`);
    }
  }

  async remove(contract_binding_ifric_id: string) {
    try {
      return await this.bindingModel.deleteOne({contract_binding_ifric_id});
    } catch(err) {
      throw new InternalServerErrorException(`Failed to delete contract: ${err.message}`);
    }
  }

  async removeAll(company_ifric_id: string) {
    try {
      return await this.bindingModel.deleteMany({data_provider_company_ifric_id: company_ifric_id});
    } catch(err) {
      throw new InternalServerErrorException(`Failed to delete contract: ${err.message}`);
    }
  }
}
