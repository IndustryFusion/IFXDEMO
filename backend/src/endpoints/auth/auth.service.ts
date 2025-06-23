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

import { Injectable } from '@nestjs/common';
import { RegisterAuthDto, CreateSubscriptionDto } from './dto/register-auth.dto';
import { UpdateAuthDto, UpdateUserDetails, UpdateSubscriptionDto } from './dto/update-auth.dto';
import { FindOneAuthDto, UserAccessDto, AccessGroupDto, AddProductDto } from './dto/find-auth-dto';
import axios from 'axios';
import { HttpException, HttpStatus } from '@nestjs/common';
import { Request } from 'express';
import { CompactEncrypt } from 'jose';
import { createHash } from 'crypto';
import * as jwt from 'jsonwebtoken';
import { FindIndexedDbAuthDto } from './dto/token.dto';

/**
 * Retrieves tokens from the keylock service.
 * Returns access and refresh tokens.
 * @throws {Error} Throws an error if there is a invalid credentials.
 * Expected behavior:
 * - Positive Test Case: Successful retrieval of tokens with HTTP status code 200.
 * - Negative Test Case: Throws invalid credentials in case of failure.
 */
@Injectable()
export class AuthService {
  private readonly registryUrl = process.env.IFRIC_REGISTRY_BACKEND_URL;
  private readonly SECRET_KEY = process.env.JWT_SECRET_KEY!;
  private readonly MASK_SECRET = process.env.MASK_SECRET!;

  deriveKey(secret: string): Uint8Array {
    const hash = createHash('sha256');
    hash.update(secret);
    return new Uint8Array(hash.digest());
  }
  
  async encryptData(data: string) {
    const encoder = new TextEncoder();
    const encryptionKey = await this.deriveKey(this.SECRET_KEY);

    const encrypted = await new CompactEncrypt(encoder.encode(data))
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .encrypt(encryptionKey);
    return encrypted;
  }

  async create(data: RegisterAuthDto) {
    try {
      // Register Company in IFRIC Registry
      let registryResponse = await axios.post(
        `${this.registryUrl}/auth/create-company`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async createCompanyUser(admin_mail: string, data: UserAccessDto, req: Request) {
    try {
      // Register Company in IFRIC Registry
      let registryResponse = await axios.post(
        `${this.registryUrl}/auth/create-user/${admin_mail}`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async createAccessGroup(company_ifric_id: string, data: AccessGroupDto, req: Request) {
    try {
      // Register Company in IFRIC Registry
      let registryResponse = await axios.post(
        `${this.registryUrl}/auth/create-access-group/${company_ifric_id}`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async addNewUserCompanyProduct(data: AddProductDto, req: Request) {
    try {
      // Register Company in IFRIC Registry
      let registryResponse = await axios.post(
        `${this.registryUrl}/auth/add-company-product`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async createFreeSubscription(customer_id: string, plan_code: string, req: Request) {
    try {
      // Register Company in IFRIC Registry
      let registryResponse = await axios.post(
        `${this.registryUrl}/auth/create-free-subscription/${customer_id}/${plan_code}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async createZohoSubscription(data: CreateSubscriptionDto, req: Request) {
    try {
      // Register Company in IFRIC Registry
      let registryResponse = await axios.post(
        `${this.registryUrl}/auth/create-zoho-subscription`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async recoverPasswordEmail(data: { email: string }) {
    try {
      // Register Company in IFRIC Registry
      let registryResponse = await axios.post(
        `${this.registryUrl}/auth/recover-password-email`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async recoverPassword(data : { email: string, temporaryPassword: string, newPassword: string }) {
    try {
      // Register Company in IFRIC Registry
      let registryResponse = await axios.post(
        `${this.registryUrl}/auth/recover-password`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }



  async logIn(data: FindOneAuthDto) {
    try {
      // Find User From IFRIC Registry
      let registryResponse = await axios.post(
        `${this.registryUrl}/auth/login`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        },
      );
      if (registryResponse.data) {
        const encryptedToken = await this.encryptData(registryResponse.data.data.jwt_token);
        registryResponse.data.data.ifricdi = this.mask(encryptedToken, process.env.MASK_SECRET);
        delete registryResponse.data.data.jwt_token;
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }
  
  private mask(input: string, key: string): string {
    return input.split('').map((char, i) =>
      (char.charCodeAt(0) ^ key.charCodeAt(i % key.length)).toString(16).padStart(2, '0')
    ).join('');
  }
  
  private unmask(masked: string, key: string): string {
    if (!key) {
      throw new Error("Mask secret is not defined");
    }
    const bytes = masked.match(/.{1,2}/g)!.map((h) => parseInt(h, 16));
    return String.fromCharCode(
      ...bytes.map((b, i) => b ^ key.charCodeAt(i % key.length))
    );
  }
  


  async getIndexedDbData(data: FindIndexedDbAuthDto) {
    try {

      const routeToken = data.token
      const { m: maskedJwt } = jwt.verify(routeToken, this.SECRET_KEY) as { m: string };
      const registryJwt = this.unmask(maskedJwt, this.MASK_SECRET);
      const decoded = jwt.decode(registryJwt) as
        | { sub?: string; user?: string; iat?: number; exp?: number }
        | null;
    

      if (!decoded) {
        throw new HttpException('Cannot decode registryJwt', HttpStatus.UNAUTHORIZED);
      }

          const registryHeader = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            Authorization: `Bearer ${registryJwt}`,
          };
            const registryResponse = await axios.post(
        `${this.registryUrl}/auth/get-indexed-db-data`,
        {
          company_id:   decoded.sub,
          email:        decoded.user,
          product_name: "IFX Platform",
        },
        { headers: registryHeader },
      );

          if (registryResponse.data) {
            const encryptedToken = await this.encryptData(registryResponse.data.data.jwt_token);
            registryResponse.data.data.ifricdi = this.mask(encryptedToken, process.env.MASK_SECRET);
            delete registryResponse.data.data.jwt_token;
            return registryResponse.data;
          }
        }
      
    catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err instanceof jwt.TokenExpiredError) {
        throw new HttpException('Token has expired', HttpStatus.UNAUTHORIZED);
      }else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getUserDetailsForRecoverPassword(email: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-user-details-by-email-recover-password/${email}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getUserDetailsByEmail(email: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-user-details-by-email-recover-password/${email}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getUserDetails(user_email: string, company_ifric_id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-user-details`,
        {
          params: {
            user_email,
            company_ifric_id
          },
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      console.log("err ",err);
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getUserDetailsByUserId(userId: string, company_ifric_id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-user-details/${userId}`,
        {
          params: {
            company_ifric_id
          },
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      console.log("err ",err);
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getUserProductAccess(userId: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-user-product-access/${userId}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getCompanyAccessGroup(company_ifric_id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-company-access-group/${company_ifric_id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getAccessGroup(id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-access-group/${id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getCompanyDetails(company_ifric_id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-company-details/${company_ifric_id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getCompanyDetailsbyRecord(id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-company-details-id/${id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getCompanyProducts(company_ifric_id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-company-products/${company_ifric_id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getProductName(id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-product-name/${id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getCompanyUsers(company_ifric_id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-company-users/${company_ifric_id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getCustomerSubscriptionStatusByCustomerId(customer_id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-customer-subscription/${customer_id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getCustomerAllInvoice(customer_id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-customer-all-invoices/${customer_id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async cancelSubscriptionBySubscriptionId(subscription_id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/cancel-subscription-by-subscription-id/${subscription_id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async findCompanySubscriptionAndSubscriptionDppAccess(company_ifric_id: string, req: Request) {
    try {
      let registryResponse = await axios.get(
        `${this.registryUrl}/auth/get-company-subscription-and-subscription-dpp-access/${company_ifric_id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async updatePassword(data: UpdateAuthDto) {
    try {
      // Find User From IFRIC Registry
      let registryResponse = await axios.patch(
        `${this.registryUrl}/auth/update-password`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if(err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async updateUserAccessGroup(id: string, data: UpdateAuthDto[], req: Request) {
    try {
      let registryResponse = await axios.patch(
        `${this.registryUrl}/auth/update-user-access-group/${id}`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async updateCompany(company_ifric_id: string, data: RegisterAuthDto, req: Request) {
    try {
      let registryResponse = await axios.patch(
        `${this.registryUrl}/auth/update-company/${company_ifric_id}`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async updateCompanyUser(data: UpdateUserDetails, req: Request) {
    try {
      let registryResponse = await axios.patch(
        `${this.registryUrl}/auth/update-company-user`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async updateAccessGroup(id: string, data: UpdateAuthDto, req: Request) {
    try {
      let registryResponse = await axios.patch(
        `${this.registryUrl}/auth/update-access-group/${id}`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async updateFreeSubscription(customer_id: string, plan_code: string, req: Request) {
    try {
      let registryResponse = await axios.patch(
        `${this.registryUrl}/auth/update-free-subscription/${customer_id}/${plan_code}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async updateZohoSubscription(data: UpdateSubscriptionDto, req: Request) {
    try {
      let registryResponse = await axios.patch(
        `${this.registryUrl}/auth/auth/update-zoho-subscription`,
        data,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch (err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async deleteAccessgroup(id: string, req: Request) {
    try {
      let registryResponse = await axios.delete(
        `${this.registryUrl}/auth/delete-access-group/${id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async deleteCompanyUser(id: string, req: Request) {
    try {
      let registryResponse = await axios.delete(
        `${this.registryUrl}/auth/delete-company-user/${id}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': req.headers['authorization']
          },
        },
      );
      if (registryResponse.data) {
        return registryResponse.data;
      }
    } catch(err) {
      if (err instanceof HttpException) {
        throw err;
      } else if (err.response) {
        throw new HttpException(err.response.data.message, err.response.status);
      } else {
        throw new HttpException(err.message, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }
}
