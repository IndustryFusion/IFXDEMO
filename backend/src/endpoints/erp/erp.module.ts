

import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ErpService } from './erp.service';
import { ErpController } from './erp.controller';
import { Erp, ErpSchema } from '../schemas/erp.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Erp.name, schema: ErpSchema }])],
  providers: [ErpService],
  controllers: [ErpController],
})
export class ErpModule {}
