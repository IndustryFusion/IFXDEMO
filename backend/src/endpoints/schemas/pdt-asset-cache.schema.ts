

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema()
export class PdtAssetCache extends Document {

  @Prop({ required: true })
  id: string;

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

  @Prop({ required: true })
  asset_category: string;

  @Prop({ type: String, default: 'NULL' })
  brand_image: string;

  @Prop({ type: String, default: 'NULL' })
  'brand': string;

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
  meta_data: {
    created_at: Date;
    created_by: string;
    updated_at?: Date;
    updated_by?: string;
  };

  @Prop({ type: Boolean, default: false })
  isScorpioUpdated: boolean;

  @Prop({ type: Boolean, default: false })
  isCacheUpdated: boolean;
}

export const PdtAssetCacheSchema = SchemaFactory.createForClass(PdtAssetCache);