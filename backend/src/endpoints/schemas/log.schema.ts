

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Log extends Document {
  @Prop()
  company_ifric_id: string;

  @Prop()
  user_email: string;

  @Prop()
  import_mode: string;

  @Prop()
  crud_mode: string;

  @Prop()
  started_at: Date;

  @Prop()
  ended_at: Date;

  @Prop()
  total_assets_passed: number;

  @Prop()
  total_assets_failed: number;

  @Prop()
  log_details: string[];

  @Prop()
  unique_identifier: string;
}

export const LogSchema = SchemaFactory.createForClass(Log);
