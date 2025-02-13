export interface FindOneAuthDto {
  email: string;
  password: string;
}

interface Product {
  product: string;
  product_roles?: string[];
  last_active?: string;
  user_role: string;
}

export interface UserAccessDto {
  company_ifric_id: string;
  user_name: string;
  user_email: string;
  user_password: string;
  products: Product[]
}


export interface userDetailsByMail {
  company_ifric_id: string;
  user_email: string;
}

export interface AccessGroupDto {
  company_id: string;
  group_name: string;
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
}

export interface AddProductDto {
  company_ifric_id: string;
  product_name: string;
  billing_id: string;
}