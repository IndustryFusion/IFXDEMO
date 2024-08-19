

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Erp extends Document {
  @Prop({ required: true })
  companyID: string;

  @Prop({ required: true, type: Object })
  erp_settings:  Record<string, any>;

  @Prop({ type: Object })
  other_settings: Record<string, any>;
}

export const ErpSchema = SchemaFactory.createForClass(Erp);
