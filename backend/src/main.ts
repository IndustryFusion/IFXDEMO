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
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as cors from 'cors';
import * as cookieParser from 'cookie-parser';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as express from 'express';
dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Split CORS_ORIGIN values by comma to handle multiple origins
  const allowedOrigins = process.env.CORS_ORIGIN?.split(',') || [];

  app.use(express.json({ limit: '50mb' })); 
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Using NestJS built-in CORS support with multiple origins from CORS_ORIGIN env
  app.use(cors({
    origin: allowedOrigins,
    credentials: true,
  }));

  app.use(cookieParser());
  const config = new DocumentBuilder()
    .setTitle('IFX Platform')
    .setDescription('The platform for IFX user registration, account and user access management for IFX, IFX applications and home of Digital Product Passport creator')
    .setVersion('v0.2.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);
  await app.listen(4008);
}
bootstrap();
