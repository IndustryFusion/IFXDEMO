
export interface ErpSettings {
  company_ifric_id:string
  erp_name: string;
  erp_url: string;
  auth_keys: string;
  vpn_url: string;
  vpn_credentials: string;
}

export interface CreateErpDto {
  id: string;
  companyID: string;
  erp_settings: ErpSettings;
  other_settings: Record<string, any>;
}
