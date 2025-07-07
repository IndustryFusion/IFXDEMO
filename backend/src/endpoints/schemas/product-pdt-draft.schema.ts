

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

@Schema()
export class ProductPDTDraft extends Document {
  @Prop()
  draft_type: string;

  @Prop()
  type:  string;

  @Prop()
  draft_name: string;

  @Prop()
  company_ifric_id: string;

  @Prop()
  created_at: Date;

  @Prop({ type: Object })
  properties: Record<string, any>;

  @Prop({ required: true, type: MongooseSchema.Types.Mixed })
  meta_data: Record<string,any>;

  @Prop({type: Boolean, default: false})
  archived: boolean;
}

export const ProductPDTDraftSchema = SchemaFactory.createForClass(ProductPDTDraft);
