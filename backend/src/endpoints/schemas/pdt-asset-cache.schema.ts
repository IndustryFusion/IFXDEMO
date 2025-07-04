

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema()
export class PdtAssetCache extends Document {

  @Prop({ required: true })
  company_ifric_id: string;

  @Prop({ required: true })
  product_name: string;

  @Prop({ type: String, default: 'NULL' })
  product_image: string;

  @Prop({ required: true })
  type: string;

  @Prop({ required: true })
  asset_status: string;

  @Prop({ type: String, default: 'NULL' })
  brand_image: string;

  @Prop({ type: String, default: 'NULL' })
  'eclass:brand': string;

  @Prop({ required: true })
  id: string;

  @Prop({ required: true })
  batch_number: string;

  @Prop({ required: true })
  creation_date: string;

  @Prop({ required: true })
  asset_cert_valid: boolean;

  @Prop({ type: Boolean, default: false })
  printed: boolean;

  @Prop({ required: true })
  asset_serial_number: string

  @Prop({ type: Boolean, default: false })
  archived: boolean;

  @Prop({
    type: String, default: 'NULL',
    enum: ["Batch with Serial Number",
      "Batch without Serial Number",
      "Batch with Group",
      'NULL']
  })
  batch_type: string;

  @Prop({ type: String, default: 'NULL' })
  batch_group_id: string;

  @Prop({ type: String, default: 'NULL' })
  production_date: string;

  @Prop({ type: Boolean, default: false })
  isRetroFit: boolean;

  @Prop({ type: Boolean, default: false })
  isPDT: boolean;

  @Prop({ type: Boolean, default: false })
  isDPP: boolean;

  @Prop({ type: Boolean, default: false })
  isGateway: boolean;

  @Prop({ type: Boolean, default: false })
  isServer: boolean;

  @Prop({ required: true, type: MongooseSchema.Types.Mixed })
  ownerCompany: Record<string,any> | string;

  @Prop({ required: true, type: MongooseSchema.Types.Mixed })
  manufacturerCompany: Record<string,any> | string;

  @Prop({ required: true, type: MongooseSchema.Types.Mixed })
  meta_data: Record<string,any>;
}

export const PdtAssetCacheSchema = SchemaFactory.createForClass(PdtAssetCache);