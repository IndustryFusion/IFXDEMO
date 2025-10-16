import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateBindingDto, UpdateBindingDto } from './dto/binding.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Binding } from '../schemas/binding.schema';
import axios from 'axios';
import { Contract } from '../schemas/contract.schema';
import { HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class BindingService {
  constructor(
    @InjectModel(Binding.name)
    private bindingModel: Model<Binding>,
    @InjectModel(Contract.name)
    private contractModel: Model<Contract>
  ) { }
  private readonly icidUrl = process.env.ICID_SERVICE_BACKEND_URL;

  async create(data: CreateBindingDto) {
    try {
      const response = await axios.post(`${this.icidUrl}/contract/binding`, {
        data_consumer_company_ifric_id: data.data_consumer_company_ifric_id,
        data_provider_company_ifric_id: data.data_provider_company_ifric_id,
        binding_datetime_string: data.binding_datetime_string
      });
      const binding_ifric_id = response.data.urn_id;

      const contractData = await this.contractModel.find({ contract_ifric_id: data.contract_ifric_id });
      if (!contractData.length) {
        throw new HttpException("No contract found with the provided consumer company ifric id", HttpStatus.NOT_FOUND);
      }

      const checkResponse = await this.bindingModel.find({ asset_ifric_id: data.asset_ifric_id, contract_id: contractData[0]._id })
      if (checkResponse.length) {
        throw new HttpException("Binding for selected asset already exist for the selected contract", HttpStatus.CONFLICT);
      }

      const bindingData = new this.bindingModel({
        contract_id: contractData[0]._id,
        contract_binding_ifric_id: binding_ifric_id,
        asset_ifric_id: data.asset_ifric_id,
        provider_company_name: data.provider_company_name,
        data_provider_company_ifric_id: data.data_provider_company_ifric_id,
        data_consumer_company_ifric_id: data.data_consumer_company_ifric_id,
        contract_binding_valid_till: new Date(data.contract_binding_valid_till),
        asset_certificate_data: data.asset_certificate_data,
        provider_company_certificate_data: data.provider_company_certificate_data,
        binding_mongo_url: data.binding_mongo_url,
        binding_mongo_username: data.binding_mongo_username,
        binding_mongo_password: data.binding_mongo_password,
        binding_mongo_database: data.binding_mongo_database,
        meta_data: {
          created_at: new Date(data.meta_data.create_at),
          created_by: data.meta_data.created_user,
          updated_at: new Date(data.meta_data.last_updated_at),
          updated_by: ""
        }
      });

      await bindingData.save();
      return { status: 201, message: 'binding created successfully', binding_ifric_id };
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async patch(data: UpdateBindingDto) {

    const updatedDoc = await this.bindingModel.findOneAndUpdate(
      { ["contract_binding_ifric_id"]: data.contract_binding_ifric_id }, // filter condition
      { $set: data },        // update with new data
      { new: true }                   // return the updated document
    ).lean();
    
    if (!updatedDoc) {
      throw new HttpException('Document not found', HttpStatus.NOT_FOUND);
    }

    return { status: 201, message: 'binding updated successfully'};
  }


  async findAll(company_ifric_id: string) {
    try {
      return await this.bindingModel.find({ data_provider_company_ifric_id: company_ifric_id }).sort({ "meta_data.created_at": -1 });
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async findAllByConsumer(company_ifric_id: string) {
    try {
      return await this.bindingModel.find({ data_consumer_company_ifric_id: company_ifric_id }).sort({ "meta_data.created_at": -1 });
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async findOne(contract_binding_ifric_id: string) {
    try {
      return await this.bindingModel.find({ contract_binding_ifric_id })
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async getAllBindingByContractId(contract_binding_ifric_id: string) {
    try {
      const bindingResponse = await this.bindingModel.find({ contract_binding_ifric_id });
      if (bindingResponse.length) {
        const response = await this.bindingModel.find({ contract_id: bindingResponse[0].contract_id });
        return response;
      } else {
        return [];
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async update(contract_binding_ifric_id: string, data: UpdateBindingDto) {
    try {
      return await this.bindingModel.findOneAndUpdate({ contract_binding_ifric_id }, data, { new: true });
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async remove(contract_binding_ifric_id: string) {
    try {
      return await this.bindingModel.deleteOne({ contract_binding_ifric_id });
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }

  async removeAll(company_ifric_id: string) {
    try {
      return await this.bindingModel.deleteMany({ data_provider_company_ifric_id: company_ifric_id });
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.NOT_FOUND);
      }
    }
  }
}
