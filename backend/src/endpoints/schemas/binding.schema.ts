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

export type BindingDocument = HydratedDocument<Binding>;

@Schema()
export class Binding {

    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Contract' })
    contract_id: mongoose.Schema.Types.ObjectId;

    @Prop()
    contract_binding_ifric_id: string;
  
    @Prop()
    asset_ifric_id: string;
  
    @Prop()
    provider_company_name: string;
  
    @Prop()
    data_provider_company_ifric_id: string;

    @Prop()
    data_consumer_company_ifric_id: string;
  
    @Prop()
    contract_binding_valid_till: Date;
  
    @Prop()
    asset_certificate_data: string;
  
    @Prop()
    provider_company_certificate_data: string;

    @Prop()
    binding_mongo_url: string;

    @Prop()
    binding_mongo_username: string;

    @Prop()
    binding_mongo_password: string;

    @Prop()
    binding_mongo_database: string;
    
    @Prop({ type: Object })
    meta_data: {
      created_at: Date;
      created_by: string;
      updated_at?: Date;
      updated_by?: string;
    };
}

export const BindingSchema = SchemaFactory.createForClass(Binding);