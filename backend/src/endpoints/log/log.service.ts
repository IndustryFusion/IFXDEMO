import { Injectable } from '@nestjs/common';
import { CreateLogDto } from './dto/create-log.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Log } from '../schemas/log.schema';
import { HttpException, HttpStatus } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PDTModel } from '../schemas/pdt-model.schema';
import { PdtAssetCache } from '../schemas/pdt-asset-cache.schema';

@Injectable()
export class LogService {
  constructor(
    @InjectModel(Log.name) 
    private readonly logModel: Model<Log>,
    @InjectModel(PDTModel.name)
    private pdtModel: Model<PDTModel>,
    @InjectModel(PdtAssetCache.name)
    private pdtAssetCacheModel: Model<PdtAssetCache>
  ) {}

  async create(data: CreateLogDto) {
    try {
      const logData = new this.logModel(data);
      await logData.save();
      return {status: 201, message: "log created successfully."};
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

  async findAll(company_ifric_id: string, count: number) {
    try {
      return await this.logModel.find({company_ifric_id}).sort({started_at: -1}).skip(count - 200).limit(count);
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

  async getModelLogs(company_ifric_id: string, product_name: string, count: number) {
    try {
      const filteredData = await this.pdtAssetCacheModel.aggregate([
        { 
          $match: { 
            company_ifric_id, 
            product_name: product_name 
          }
        },
        {
          $group: {
            _id: {
              batch_number: "$batch_number",
              asset_serial_number: "$asset_serial_number"
            }
          }
        },
        {
          $project: {
            _id: 0,
            batch_number: "$_id.batch_number",
            asset_serial_number: "$_id.asset_serial_number"
          }
        }
      ]);
      
      const batches = filteredData.map((data) => data.batch_number);
      const serialNumbers = filteredData.map((data) => data.asset_serial_number);
      const models = await this.pdtModel.find({company_id: company_ifric_id, product_name});
      const productModels = models.map((data) => data.product_name);
      const uniqueIdentifiers = [...batches, ...serialNumbers, ...productModels];
      return await this.logModel.find({
        company_ifric_id,
        unique_identifier: { $in: uniqueIdentifiers }
      })
      .sort({ started_at: -1 })
      .skip(count - 20)
      .limit(count);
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

  async getLogsBySearch(company_ifric_id: string, value: string, count: number) {
    try {
      const regex = new RegExp(`${value}`, 'i');
      const query = {
        company_ifric_id,
        $or: [
          { user_email: { $regex: regex} },
          { import_mode: { $regex: regex } },
          { crud_mode: { $regex: regex } },
          { unique_identifier: { $regex: regex } }
        ]
      };
      
      return await this.logModel.find(query).sort({ started_at: -1 }).skip(count - 200).limit(count);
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

  async getLogsByFilter(company_ifric_id: string, value: Record<string,[]>, count: number) {
    try {
      const query: any = {
        company_ifric_id,
      };
  
      if (value.user_email?.length) {
        query.user_email = { $in: value.user_email };
  
        if (value.import_mode?.length) {
          query.import_mode = { $in: value.import_mode };
  
          if (value.crud_mode?.length) {
            query.crud_mode = { $in: value.crud_mode };
          }
        }
      } else if (value.import_mode?.length) {
        query.import_mode = { $in: value.import_mode };
  
        if (value.crud_mode?.length) {
          query.crud_mode = { $in: value.crud_mode };
        }
      } else if (value.crud_mode?.length) {
        query.crud_mode = { $in: value.crud_mode };
      }
      return await this.logModel.find(query).sort({ started_at: -1 }).skip(count - 200).limit(count);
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

  // async getBatchLogs(company_ifric_id: string, batch_number: string, count: number) {
  //   try {
  //     const uniqueIdentifiers = await this.assetCacheModel.find({company_ifric_id, batch_number});
  //     const serialNumbers = uniqueIdentifiers.map((data) => data.asset_serial_number);
  //     return await this.logModel.find({
  //       company_ifric_id,
  //       unique_identifier: {$in: serialNumbers}
  //     })
  //     .skip(count-20)
  //     .limit(20)
  //     .sort({started_at: -1})
  //   } catch(err) {
  //     if (err instanceof HttpException) {
  //       throw err;
  //     } else if(err.response) {
  //       throw new HttpException(err.response.data.message, err.response.status);
  //     } else {
  //       throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
  //     }
  //   }
  // }

  findOne(id: number) {
    return `This action returns a #${id} log`;
  }

  remove(id: number) {
    return `This action removes a #${id} log`;
  }

  @Cron('0 0 1 * *')
  async deleteOldLogs() {
    try {
      const count = await this.logModel.estimatedDocumentCount();
      if(count > 1000) {
        const oldestRecords = await this.logModel.find().limit(count - 1000).select('_id');
        const idsToDelete = oldestRecords.map(record => record._id); 
        await this.logModel.deleteMany({ _id: { $in: idsToDelete } });
      }
      return {status: 204, message: "Old logs deleted successfully"}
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
