//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//   http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//
// src/model-object.schema.ts


import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type PDTModelDocument = PDTModel & Document;

@Schema()
export class PDTModel {

  @Prop({ required: true })
  type: string;

  @Prop({ required: true })
  product_name: string;

  @Prop({ required: true })
  company_id: string;

  @Prop({ type: Number, default: 0 })
  asset_count: number;

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  properties: Record<string, any>;

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  live_data: Record<string, any>;

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  relationship: Record<string, any>;

  @Prop({ type: Boolean, default: false })
  archived: boolean;

  @Prop({ type: Boolean, default: false })
  auto_cert: boolean;

  @Prop({ type: Boolean, default: false })
  isPDT: boolean;

  @Prop({ type: Boolean, default: false })
  isDPP: boolean;

  @Prop({ type: Boolean, default: false })
  isRetroFit: boolean;

  @Prop({ type: Number, default: 0 })
  pdt_count: number;

  @Prop({ required: true, type: MongooseSchema.Types.Mixed })

  meta_data: {
    created_at: Date;
    created_by: string;
    updated_at?: Date;
    updated_by?: string;
  };
}

export const PDTModelSchema = SchemaFactory.createForClass(PDTModel);