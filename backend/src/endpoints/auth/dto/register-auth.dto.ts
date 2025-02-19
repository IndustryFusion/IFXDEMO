export interface RegisterAuthDto {
  company_name: string;
  registration_number: number;
  company_ifric_id: string;
  address_1: string;
  address_2: string;
  country: string;
  zip: string;
  admin_name: string;
  position: string;
  email: string;
  password: string;
  company_size: string;
  company_category_id: number;
  company_category: string;
}

export class CreateSubscriptionDto {
  zoho_customer_id: string;
  plan: Record<string, any>;
  addons: Record<string, any>[];
}
