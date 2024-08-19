import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateErpDto, ErpSettings } from '../erp/dto/erp.dto';
import { Erp } from '../schemas/erp.schema';

@Injectable()
export class ErpService {
  constructor(@InjectModel(Erp.name) private readonly erpModel: Model<Erp>) {}

  async create(createErpDto: CreateErpDto): Promise<Erp> {
    const existingErp = await this.erpModel.findOne({ companyID: createErpDto.companyID }).exec();
    if (existingErp) {
      throw new ConflictException(`ERP settings for company ID ${createErpDto.companyID} already exist`);
    }
    const createdErp = new this.erpModel(createErpDto);
    return createdErp.save();
  }

  async findByCompanyID(companyID: string): Promise<Erp> {
    const erp = await this.erpModel.findOne({ companyID }).exec();
    if (!erp) {
      throw new NotFoundException(`ERP settings for company ID ${companyID} not found`);
    }
    return erp;
  }

  async updateByCompanyID(
    companyID: string,
    updateErpDto: CreateErpDto,
  ): Promise<Erp> {
    const updatedErp = await this.erpModel
      .findOneAndUpdate({ companyID }, updateErpDto, { new: true })
      .exec();
    if (!updatedErp) {
      throw new NotFoundException(`ERP settings for company ID ${companyID} not found`);
    }
    return updatedErp;
  }
}
