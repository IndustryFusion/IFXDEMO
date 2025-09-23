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

import * as dotenv from 'dotenv';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthController } from './endpoints/auth/auth.controller';
import { AssetController } from './endpoints/asset/asset.controller';
import { FileController } from './endpoints/file/file.controller';
import { AuthService } from './endpoints/auth/auth.service';
import { AssetService } from './endpoints/asset/asset.service';
import { FileService } from './endpoints/file/file.service';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { jwtConstants } from './endpoints/auth/constants';
import { MongodbTemplatesService } from './endpoints/mongodb-templates/mongodb-templates.service';
import { MongodbTemplatesController } from './endpoints/mongodb-templates/mongodb-templates.controller';
import { Certificate, CertificateSchema } from './endpoints/schemas/certificate.schema';
import { CertificateController } from './endpoints/certificate/certificate.controller';
import { CertificateService } from './endpoints/certificate/certificate.service';
import { ContractController } from './endpoints/contract/contract.controller';
import { ContractService } from './endpoints/contract/contract.service';
import { BindingController } from './endpoints/binding/binding.controller';
import { BindingService } from './endpoints/binding/binding.service';
import { Contract, ContractSchema } from './endpoints/schemas/contract.schema';
import { Binding, BindingSchema } from './endpoints/schemas/binding.schema';
import { HelpcenterController } from './endpoints/helpcenter/helpcenter.controller';
import { HelpcenterService } from './endpoints/helpcenter/helpcenter.service';
import { EmailService } from './endpoints/helpcenter/email.service';
import { HelpCenterSchema, HelpCenter } from './endpoints/schemas/help-center.schema';
import { ProductPDTDraft, ProductPDTDraftSchema } from './endpoints/schemas/product-pdt-draft.schema';
import { PDTModelSchema, PDTModel } from './endpoints/schemas/pdt-model.schema';
import { PdtModelController } from './endpoints/pdt-model/pdt-model.controller';
import { PdtModelService } from './endpoints/pdt-model/pdt-model.service';
import { LogService } from './endpoints/log/log.service';
import { LogController } from './endpoints/log/log.controller';
import { PdtAssetCacheController } from './endpoints/pdt-asset-cache/pdt-asset-cache.controller';
import { PdtAssetCacheService } from './endpoints/pdt-asset-cache/pdt-asset-cache.service';
import { PdtAssetCache, PdtAssetCacheSchema } from './endpoints/schemas/pdt-asset-cache.schema';
import { LogSchema, Log } from './endpoints/schemas/log.schema';
import { ModelPDTDraft, ModelPDTDraftSchema } from './endpoints/schemas/model-pdt-draft.schema';
import { ProductPdtDraftController } from './endpoints/product-pdt-draft/product-pdt-draft.controller';
import { ProductPdtDraftService } from './endpoints/product-pdt-draft/product-pdt-draft.service';
import { ModelPdtDraftController } from './endpoints/model-pdt-draft/model-pdt-draft.controller';
import { ModelPdtDraftService } from './endpoints/model-pdt-draft/model-pdt-draft.service';
import { CompanyController } from './endpoints/company/company.controller';
import { CompanyService } from './endpoints/company/company.service';
import { PurchasedPdtCache, PurchasedPdtCacheSchema } from './endpoints/schemas/purchased-pdt-cache.schema';
import { PurchasedPdtCacheController } from './endpoints/purchased-pdt-cache/purchased-pdt-cache.controller';
import { PurchasedPdtCacheService } from './endpoints/purchased-pdt-cache/purchased-pdt-cache.service';

dotenv.config();
const mongoURI = process.env.MONGO_URL;
@Module({
  imports: [
    MongooseModule.forRoot(mongoURI),
    MongooseModule.forFeature([
      { name: Certificate.name, schema: CertificateSchema },
      { name: Contract.name, schema: ContractSchema },
      { name: Binding.name, schema: BindingSchema },
      { name: HelpCenter.name, schema: HelpCenterSchema },
      { name: ProductPDTDraft.name, schema: ProductPDTDraftSchema },
      { name: PDTModel.name, schema: PDTModelSchema },
      { name: PdtAssetCache.name, schema: PdtAssetCacheSchema },
      { name: Log.name, schema: LogSchema },
      { name: ModelPDTDraft.name, schema: ModelPDTDraftSchema },
      { name: PurchasedPdtCache.name, schema: PurchasedPdtCacheSchema },
    ]),
    JwtModule.register({
      global: true,
      secret: jwtConstants.secret,
      signOptions: { expiresIn: '1516242622s' },
    }),
  ],
  controllers: [
    AppController,
    AuthController,
    AssetController,
    MongodbTemplatesController,
    CertificateController,
    FileController,
    ContractController,
    BindingController,
    HelpcenterController,
    PdtModelController,
    LogController,
    PdtAssetCacheController,
    ProductPdtDraftController,
    ModelPdtDraftController,
    CompanyController,
    PurchasedPdtCacheController
  ],
  providers: [
    AppService,
    AuthService,
    AssetService,
    MongodbTemplatesService,
    CertificateService,
    FileService,
    ContractService,
    BindingService,
    HelpcenterService,
    EmailService,
    PdtModelService,
    LogService,
    PdtAssetCacheService,
    ProductPdtDraftService,
    ModelPdtDraftService,
    CompanyService,
    PurchasedPdtCacheService
  ],
})
export class AppModule {}
