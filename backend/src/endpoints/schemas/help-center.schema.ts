

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class HelpCenter extends Document {
  @Prop({ required: true })
  company_id: string;

  @Prop({ required: true })
  active:  boolean;

  @Prop({ required: true })
  user_email: string;

  @Prop({ required: true })
  ticket_key: string;

  @Prop({ required: true })
  due_date: string;

  @Prop({ required: true })
  ticket_status: string;
}

export const HelpCenterSchema = SchemaFactory.createForClass(HelpCenter);
