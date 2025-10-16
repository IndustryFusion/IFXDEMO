// 
// Copyright (c) 2024 IB Systems GmbH 
// 
// Licensed under the Apache License, Version 2.0 (the "License"); 
// you may not use this file except in compliance with the License. 
// You may obtain a copy of the License at 
// 
// http://www.apache.org/licenses/LICENSE-2.0 
// 
// Unless required by applicable law or agreed to in writing, software 
// distributed under the License is distributed on an "AS IS" BASIS, 
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. 
// See the License for the specific language governing permissions and 
// limitations under the License. 
// 

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import * as mongoose from 'mongoose';
import { HydratedDocument } from 'mongoose';

export type ContractDocument = HydratedDocument<Contract>;

@Schema()
export class Contract {

  @Prop()
  contract_ifric_id: string;

  @Prop()
  asset_type: string;

  @Prop()
  contract_name: string;

  @Prop()
  consumer_company_name: string;

  @Prop()
  data_consumer_company_ifric_id: string;

  @Prop()
  contract_type: string;

  @Prop()
  contract_clauses: string[];

  @Prop()
  data_type: string[];

  @Prop()
  interval: number;

  @Prop()
  contract_valid_till: Date;

  @Prop()
  asset_properties: string[];

  @Prop()
  consumer_company_certificate_data: string;

  @Prop({ type: Object })
  meta_data: {
    created_at: Date;
    created_by: string;
    updated_at?: Date;
    updated_by?: string;
  };
}

export const ContractSchema = SchemaFactory.createForClass(Contract);