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

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Delete,
  Patch
} from '@nestjs/common';
import { ModelObjectService } from './model-object.service';
import { ModelObjectDto } from './dto/model-object.dto';
import { ModelObject } from '../schemas/model-object.schema';

@Controller('model-object')
export class ModelObjectController {
  constructor(private readonly modelObjectService: ModelObjectService) {}

  @Post('/create-model')
  async createModel(@Body() createModelObjectDto) {
    return this.modelObjectService.createModel(createModelObjectDto);
  }

  @Post()
  async create(@Body() createModelObjectDto: ModelObjectDto): Promise<ModelObject> {
    return this.modelObjectService.create(createModelObjectDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<ModelObject> {
    return this.modelObjectService.findOne(id);
  }

  @Get()
  async findAll(): Promise<ModelObject[]> {
    return this.modelObjectService.findAll();
  }

  @Patch('/update-by-product-name/:product_name')
  async updateByProductName(
    @Param('product_name') product_name: string,
    @Body() updateData: Partial<ModelObjectDto>
  ): Promise<ModelObject> {
    return this.modelObjectService.updateModelByProductName(product_name, updateData);
  }
}
