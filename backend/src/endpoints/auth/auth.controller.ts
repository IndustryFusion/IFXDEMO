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
  Req,
  Query
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterAuthDto, CreateSubscriptionDto } from './dto/register-auth.dto';
import { UpdateAuthDto, UpdateUserDetails, UpdateSubscriptionDto } from './dto/update-auth.dto';
import { AuthGuard } from './auth.guard';
import { ApiBody } from '@nestjs/swagger';
import { Request } from 'express';
import { UserAccessDto, AccessGroupDto, AddProductDto } from './dto/find-auth-dto';
import { FindIndexedDbAuthDto } from './dto/token.dto';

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

  @Post('get-indexed-db-data')
  getIndexedData(@Body() data: FindIndexedDbAuthDto) {
    try {
      return this.authService.getIndexedDbData(data);
    } catch (err) {
      throw err;
    }
  }

  @Post('create-company')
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

  @Post('recover-password-email')
  @ApiBody({ 
    description: 'Send a password recovery email to the user', 
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'admin@acme.com' }
      }
    }
  })
  recoverPasswordEmail(@Body() data: { email: string}) {
    return this.authService.recoverPasswordEmail(data);
  }

  @Post('recover-password')
  @ApiBody({
    description: 'Recover a user password using a temporary password and set a new password',
    required: true,
    schema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          example: 'user@example.com',
          description: 'The email address of the user',
        },
        temporaryPassword: {
          type: 'string',
          example: 'Temp@1234',
          description: 'The temporary password sent to the user',
        },
        newPassword: {
          type: 'string',
          example: 'NewStrongP@ssw0rd!',
          description: 'The new password to be set for the user',
        },
      },
      required: ['email', 'temporaryPassword', 'newPassword'],
    },
  })
  async recoverPassword(@Body() data: { email: string, temporaryPassword: string, newPassword: string }) {
    return this.authService.recoverPassword(data);
  }

  @UseGuards(AuthGuard)
  @Post('create-user/:admin_mail')
  @ApiBody({
    description: 'Details for creating a company user',
    required: true,
    schema: {
      type: 'object',
      properties: {
        company_ifric_id: {
          type: 'string',
          example: 'IFRIC12345'
        },
        user_name: {
          type: 'string',
          example: 'John Doe'
        },
        user_email: {
          type: 'string',
          example: 'johndoe@example.com'
        },
        user_password: {
          type: 'string',
          example: 'securepassword123'
        },
        products: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              product_name: {
                type: 'string',
                example: 'ProductA'
              },
              product_version: {
                type: 'string',
                example: 'v1.0'
              }
            }
          },
          example: [
            { product_name: 'ProductA', product_version: 'v1.0' },
            { product_name: 'ProductB', product_version: 'v2.1' }
          ]
        }
      },
      required: ['company_ifric_id', 'user_name', 'user_email', 'user_password', 'products'],
    },
  })
  createCompanyUser(@Param('admin_mail') admin_mail: string, @Body() data: UserAccessDto, @Req() req: Request) {
    return this.authService.createCompanyUser(admin_mail, data, req);
  }

  @UseGuards(AuthGuard)
  @Post('create-access-group/:company_ifric_id')
  @ApiBody({
    description: 'Details for creating an access group',
    required: true,
    schema: {
      type: 'object',
      properties: {
        company_id: {
          type: 'string',
          example: 'COMPANY12345'
        },
        group_name: {
          type: 'string',
          example: 'Admin Group'
        },
        create: {
          type: 'boolean',
          example: true
        },
        read: {
          type: 'boolean',
          example: true
        },
        update: {
          type: 'boolean',
          example: false
        },
        delete: {
          type: 'boolean',
          example: false
        }
      },
      required: ['company_id', 'group_name', 'create', 'read', 'update', 'delete'],
    },
  })
  createAccessGroup(@Param('company_ifric_id') company_ifric_id: string, @Body() data: AccessGroupDto, @Req() req: Request) {
    return this.authService.createAccessGroup(company_ifric_id, data, req);
  }

  @UseGuards(AuthGuard)
  @Post('new-user-add-company-product')
  @ApiBody({
    description: 'Add a new product to the company',
    required: true,
    schema: {
      type: 'object',
      properties: {
        company_ifric_id: {
          type: 'string',
          example: 'COMPANY_IFRIC_ID_456',
          description: 'The unique IFRIC ID of the company',
        },
        product_name: {
          type: 'string',
          example: 'Product X',
          description: 'The name of the product to be added',
        },
        billing_id: {
          type: 'string',
          example: 'BILLING_ID_789',
          description: 'The billing ID for the product',
        },
      },
      required: ['company_ifric_id', 'product_name', 'billing_id'],
    },
  })
  addNewUserCompanyProduct(@Body() data: AddProductDto, @Req() req: Request) {
    return this.authService.addNewUserCompanyProduct(data, req);
  }

  @UseGuards(AuthGuard)
  @Post('create-free-subscription/:customer_id/:plan_code')
  createFreeSubscription(@Param('customer_id') customer_id: string, @Param('plan_code') plan_code: string, @Req() req: Request) {
    return this.authService.createFreeSubscription(customer_id, plan_code, req);
  }

  @UseGuards(AuthGuard)
  @Post('/create-zoho-subscription')
  @ApiBody({
    description: 'Details for creation of subscription',
    required: true,
    schema: {
      type: 'object',
      properties: {
        company_id: {
          type: 'string',
          example: '665250000000318049'
        },
        plan: {
          type: 'object',
          example: { 
            "plan_code": "2Y", 
            "quantity": 1
          }
        },
        addons: {
          type: 'array',
          example: [ 
            { 
              "addon_code": "A1", 
              "quantity": 500
            }
          ]
        }
      },
      required: ['subscription_id'],
    },
  })
  createZohoSubscription(@Body() data: CreateSubscriptionDto, @Req() req: Request) {
    return this.authService.createZohoSubscription(data, req);
  }

  @UseGuards(AuthGuard)
  @Post('cancel-subscription-by-subscription-id/:subscription_id')
  async cancelSubscription(@Param('subscription_id') subscription_id: string, @Req() req: Request) {
    return this.authService.cancelSubscriptionBySubscriptionId(subscription_id, req);
  }

  @Get('/get-user-details-by-email-recover-password/:email')
  getUserDetailsForRecoverPassword(@Param('email') email: string, @Req() req: Request) {
    return this.authService.getUserDetailsForRecoverPassword(email, req);
  }

  @UseGuards(AuthGuard)
  @Get('/get-user-details-by-email/:email')
  getUserDetailsByEmail(@Param('email') email: string, @Req() req: Request) {
    return this.authService.getUserDetailsByEmail(email, req);
  }

  @UseGuards(AuthGuard)
  @Get('/get-user-details')
  getUserDetails(@Query('user_email') user_email: string, @Query('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    return this.authService.getUserDetails(user_email, company_ifric_id, req);
  }

  @UseGuards(AuthGuard)
  @Get('/get-user-details/:userId')
  getUserDetailsByUserId(@Param('userId') userId: string, @Query('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    return this.authService.getUserDetailsByUserId(userId, company_ifric_id, req);
  }

  @UseGuards(AuthGuard)
  @Get('/get-user-product-access/:userId')
  getUserProductAccess(@Param('userId') userId: string, @Req() req: Request) {
    return this.authService.getUserProductAccess(userId, req);
  }
  
  @UseGuards(AuthGuard)
  @Get('/get-company-access-group/:company_ifric_id')
  getCompanyAccessGroup(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    return this.authService.getCompanyAccessGroup(company_ifric_id, req);
  }
  
  @UseGuards(AuthGuard)
  @Get('/get-access-group/:id')
  getAccessGroup(@Param('id') id: string, @Req() req: Request) {
    return this.authService.getAccessGroup(id, req);
  }
  
  @UseGuards(AuthGuard)
  @Get('/new-user-get-company-details/:company_ifric_id')
  getNewUserCompanyDetails(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    return this.authService.getCompanyDetails(company_ifric_id, req);
  }
  
  @UseGuards(AuthGuard)
  @Get('/get-company-details/:company_ifric_id')
  getCompanyDetails(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    return this.authService.getCompanyDetails(company_ifric_id, req);
  }
  
  @UseGuards(AuthGuard)
  @Get('/get-company-details-id/:id')
  getCompanyDetailsByID(@Param('id') id: string, @Req() req: Request) {
    return this.authService.getCompanyDetailsbyRecord(id, req);
  }
  
  @UseGuards(AuthGuard)
  @Get('/get-company-products/:company_ifric_id')
  getCompanyProducts(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    return this.authService.getCompanyProducts(company_ifric_id, req);
  }
  
  @UseGuards(AuthGuard)
  @Get('/get-product-name/:id')
  getProductName(@Param('id') id: string, @Req() req: Request) {
    return this.authService.getProductName(id, req);
  }
  
  @UseGuards(AuthGuard)
  @Get('/get-company-users/:company_ifric_id')
  getCompanyUsers(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    return this.authService.getCompanyUsers(company_ifric_id, req);
  }

  @UseGuards(AuthGuard)
  @Get('get-company-subscription-and-subscription-dpp-access/:company_ifric_id')
  findCompanySubscriptionAndSubscriptionDppAccess(@Param('company_ifric_id') company_ifric_id: string, @Req() req: Request) {
    return this.authService.findCompanySubscriptionAndSubscriptionDppAccess(company_ifric_id, req);
  }

  @UseGuards(AuthGuard)
  @Get('/get-customer-subscription/:customer_id')
  async getSubscriptionsByCustomerId(@Param('customer_id') customerId: string, @Req() req: Request) {
    return await this.authService.getCustomerSubscriptionStatusByCustomerId(customerId, req);
  }

  @UseGuards(AuthGuard)
  @Get('/get-customer-all-invoices/:customer_id')
  getCustomerAllInvoice(@Param('customer_id') customer_id: string, @Req() req: Request) {
    return this.authService.getCustomerAllInvoice(customer_id, req);
  }

  @Patch('update-password')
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
  updatePassword(@Body() updateAuthDto: UpdateAuthDto) {
    return this.authService.updatePassword(updateAuthDto);
  }

  @UseGuards(AuthGuard)
  @Patch('/update-user-access-group/:id')
  @ApiBody({
    description: 'Update user access group information',
    required: true,
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          email: { type: 'string', example: 'user@example.com', description: 'The email of the user to be updated' },
          newPassword: { type: 'string', example: 'NewPassword123!', description: 'New password for the user' },
          oldPassword: { type: 'string', example: 'OldPassword123!', description: 'Old password of the user' },
          product_name: { type: 'string', example: 'Product A', description: 'Name of the product' },
          group_name: { type: 'string', example: 'Admin Group', description: 'Access group name' },
          create: { type: 'boolean', example: true, description: 'Permission to create resources' },
          read: { type: 'boolean', example: true, description: 'Permission to read resources' },
          update: { type: 'boolean', example: true, description: 'Permission to update resources' },
          delete: { type: 'boolean', example: false, description: 'Permission to delete resources' },
          company_id: { type: 'string', example: 'company-12345', description: 'Company ID' },
          user_id: { type: 'string', example: 'user-67890', description: 'User ID' },
          product_id: { type: 'string', example: 'product-11223', description: 'Product ID' },
          access_group_id: { type: 'string', example: 'group-33445', description: 'Access group ID' },
          product: { type: 'string', example: 'Software', description: 'Product type or category' },
          user_role: { type: 'string', example: 'Admin', description: 'Role of the user in the system' },
          company_ifric_id: { type: 'string', example: 'ifric-company-55667', description: 'IFRIC ID of the company' },
          user_email: { type: 'string', example: 'admin@company.com', description: 'User email for authentication' },
          jwt_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR...', description: 'JWT token for authentication' },
        },
      },
    },
  })
  updateUserAccessGroup(@Param('id') id: string, @Body() data: UpdateAuthDto[], @Req() req: Request) {
    return this.authService.updateUserAccessGroup(id, data, req);
  }
  
  @UseGuards(AuthGuard)
  @Patch('/update-company/:id')
  @ApiBody({
    description: 'Details for creating a company',
    required: true,
    schema: {
      type: 'object',
      properties: {
        company_name: {
          type: 'string',
          example: 'Example Company Ltd.'
        },
        registration_number: {
          type: 'string',
          example: 'REG123456'
        },
        company_ifric_id: {
          type: 'string',
          example: 'IFRIC54321'
        },
        address_1: {
          type: 'string',
          example: '123 Main Street'
        },
        city: {
          type: 'string',
          example: 'New York'
        },
        country: {
          type: 'string',
          example: 'USA'
        },
        zip: {
          type: 'string',
          example: '10001'
        },
        admin_name: {
          type: 'string',
          example: 'John Admin'
        },
        position: {
          type: 'string',
          example: 'CEO'
        },
        email: {
          type: 'string',
          example: 'admin@example.com'
        },
        password: {
          type: 'string',
          example: 'strongpassword123'
        },
        company_size: {
          type: 'string',
          example: '100-500'
        },
        company_category_id: {
          type: 'number',
          example: 1
        },
        company_category: {
          type: 'string',
          example: 'IT Services'
        },
        meta_data: {
          type: 'object',
          additionalProperties: true,
          example: { industry: 'Technology', revenue: '1M+' }
        },
        company_domain: {
          type: 'string',
          example: 'example.com'
        }
      },
      required: [
        'company_name',
        'registration_number',
        'company_ifric_id',
        'address_1',
        'city',
        'country',
        'zip',
        'admin_name',
        'position',
        'email',
        'password',
        'company_size',
        'company_category',
        'meta_data',
        'company_domain',
      ],
    },
  })
  updateCompany(@Param('company_ifric_id') company_ifric_id: string, @Body() data: RegisterAuthDto, @Req() req: Request) {
    return this.authService.updateCompany(company_ifric_id, data, req);
  }
  
  @UseGuards(AuthGuard)
  @Patch('/update-company-user')
  @ApiBody({
    description: 'Update user details with optional fields for user information and password changes',
    required: true,
    schema: {
      type: 'object',
      properties: {
        company_ifric_id: { type: 'string', example: 'company-ifric-123', description: 'Unique identifier for the company' },
        user_id: { type: 'string', example: 'user-456', description: 'Unique identifier for the user' },
        user_name: { type: 'string', example: 'John Doe', description: 'Name of the user' },
        user_email: { type: 'string', example: 'john.doe@example.com', description: 'Email address of the user' },
        user_image: { type: 'string', example: 'https://example.com/path/to/image.jpg', description: 'URL to the user\'s profile image' },
        old_password: { type: 'string', example: 'OldPassword123', description: 'Old password for the user (if changing password)' },
        new_password: { type: 'string', example: 'NewPassword456', description: 'New password for the user (if changing password)' },
        jwt_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR...', description: 'JWT token for authenticating the user' },
      },
      required: ['company_ifric_id', 'user_id'],
    },
  })
  updateCompanyUser(@Body() data: UpdateUserDetails, @Req() req: Request) {
    return this.authService.updateCompanyUser(data, req);
  }

  @UseGuards(AuthGuard)
  @Patch('/update-access-group/:id')
  @ApiBody({
    description: 'Update authentication or authorization-related details',
    required: true,
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'user@example.com', description: 'The email of the user' },
        newPassword: { type: 'string', example: 'NewStrongP@ssw0rd!', description: 'The new password for the user' },
        oldPassword: { type: 'string', example: 'OldWeakP@ssw0rd!', description: 'The old password for the user' },
        product_name: { type: 'string', example: 'Product A', description: 'Name of the product' },
        group_name: { type: 'string', example: 'Admin Group', description: 'Name of the access group' },
        create: { type: 'boolean', example: true, description: 'Permission to create resources' },
        read: { type: 'boolean', example: true, description: 'Permission to read resources' },
        update: { type: 'boolean', example: true, description: 'Permission to update resources' },
        delete: { type: 'boolean', example: false, description: 'Permission to delete resources' },
        company_id: { type: 'string', example: 'company-12345', description: 'ID of the company' },
        user_id: { type: 'string', example: 'user-67890', description: 'ID of the user' },
        product_id: { type: 'string', example: 'product-11223', description: 'ID of the product' },
        access_group_id: { type: 'string', example: 'group-33445', description: 'ID of the access group' },
        product: { type: 'string', example: 'Software', description: 'Product type or category' },
        user_role: { type: 'string', example: 'Admin', description: 'Role of the user in the system' },
        company_ifric_id: { type: 'string', example: 'ifric-company-55667', description: 'IFRIC ID of the company' },
        user_email: { type: 'string', example: 'admin@company.com', description: 'Email of the user for updating credentials' },
        jwt_token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR...', description: 'JWT token for authentication' },
      },
    },
  })
  updateAccessGroup(@Param('id') id: string, @Body() data: UpdateAuthDto, @Req() req: Request) {
    return this.authService.updateAccessGroup(id, data, req);
  }

  @UseGuards(AuthGuard)
  @Patch('/update-zoho-subscription')
  @ApiBody({
    description: 'Details for updating subscription',
    required: true,
    schema: {
      type: 'object',
      properties: {
        subscription_id: {
          type: 'string',
          example: '665250000000318049'
        },      
        plan: {
          type: 'object',
          example: { 
            "plan_code": "2Y", 
            "quantity": 1
          }          
        },
        addons: {
          type: 'array',
          example: [ 
            { 
              "addon_code": "A1", 
              "quantity": 500
            }
          ]
        }
      },
      required: ['subscription_id'],
    },
  })
  updateZohoSubscription(@Body() data: UpdateSubscriptionDto, @Req() req: Request) {
    return this.authService.updateZohoSubscription(data, req);
  }

  @UseGuards(AuthGuard)
  @Post('update-free-subscription/:customer_id/:plan_code')
  updateFreeSubscription(@Param('customer_id') customer_id: string, @Param('plan_code') plan_code: string, @Req() req: Request) {
    return this.authService.updateFreeSubscription(customer_id, plan_code, req);
  }

  @UseGuards(AuthGuard)
  @Delete('/delete-access-group/:id')
  deleteAccessgroup(@Param('id') id: string, @Req() req: Request) {
    return this.authService.deleteAccessgroup(id, req);
  }

  @UseGuards(AuthGuard)
  @Delete('/delete-company-user/:id')
  deleteCompanyUser(@Param('id') id: string, @Req() req: Request) {
    return this.authService.deleteCompanyUser(id, req);
  }

}
