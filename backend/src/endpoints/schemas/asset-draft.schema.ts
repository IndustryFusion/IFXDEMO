

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class AssetDraft extends Document {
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
}

export const AssetDraftSchema = SchemaFactory.createForClass(AssetDraft);
