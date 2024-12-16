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
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { AuthGuard } from './auth.guard';
import { ApiBody } from '@nestjs/swagger';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiBody({ 
    description: 'Login credentials', 
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'user@example.com' },
        password: { type: 'string', example: 'password123' },
        product_name: {type: 'string', example: 'IFXPlatform' }

      }
    }
  })  
  logIn(@Body() data: RegisterAuthDto) {
    return this.authService.logIn(data);
  }

  @Post()
  @ApiBody({ 
    description: 'Company registration details', 
    schema: {
      type: 'object',
      properties: {
        company_name: { type: 'string', example: 'Acme Corporation' },
        registration_number: { type: 'number', example: 12345 },
        company_ifric_id: { type: 'string', example: 'IFRIC123' },
        address_1: { type: 'string', example: '123 Business Street' },
        address_2: { type: 'string', example: 'Suite 456' },
        country: { type: 'string', example: 'United States' },
        zip: { type: 'string', example: '12345' },
        admin_name: { type: 'string', example: 'John Doe' },
        position: { type: 'string', example: 'CEO' },
        email: { type: 'string', example: 'admin@acme.com' },
        password: { type: 'string', example: 'securePassword123' },
        company_size: { type: 'string', example: 'Medium' },
        company_category: { type: 'string', example: 'Technology' }
      }
    }
  })  
  create(@Body() createAuthDto: RegisterAuthDto) {
    return this.authService.create(createAuthDto);
  }

  @UseGuards(AuthGuard)
  @Get()
  findAll() {
    return this.authService.findAll();
  }

  @Patch(':id')
  @ApiBody({ 
    description: 'Password update details', 
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'user@example.com' },
        oldPassword: { type: 'string', example: 'oldPassword123' },
        newPassword: { type: 'string', example: 'newPassword456' }
      }
    }
  })  
  update(@Param('id') id: string, @Body() updateAuthDto: UpdateAuthDto) {
    return this.authService.update(id, updateAuthDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.authService.remove(+id);
  }
}
