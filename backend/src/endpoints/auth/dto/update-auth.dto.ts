export interface UpdateAuthDto {
  email: string;
  newPassword: string;
  oldPassword: string;
}

export interface UpdateUserDetails {
  company_ifric_id: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  user_image?: string;
  old_password?: string;
  new_password?: string;
  jwt_token?: string;
}

export class UpdateSubscriptionDto {
  subscription_id: string;
  plan: Record<string, any>;
  addons: Record<string, any>[];
}