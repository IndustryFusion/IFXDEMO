export class CreatePdtAssetCacheDto {
    company_ifric_id: string;
    product_name: string;
    product_image: string;
    type:  string;
    asset_status:  string;
    brand_image: string;
    brand: string;
    id: string;
    creation_date: string;
    asset_cert_valid: boolean;
    printed: boolean;
    isRetroFit?: boolean;
    isPDT?: boolean;
    isGateway?: boolean;
    isServer?: boolean;
    meta_data?: Record<string,any>;
    _id?: string; 
    asset_category: string;
    asset_serial_number: string;
    user_email: string;
}

export class UpdatePdtAssetCacheDto {   
    product_name?: string;
    product_image?: string;
    asset_status?:  string;
    brand_image?: string;
    brand?: string;
    asset_cert_valid?: boolean;
    printed?: boolean;
    isRetroFit?: boolean;
    isPDT?: boolean;
    isGateway?: boolean;
    isServer?: boolean;
    meta_data?: Record<string,any>;
    user_email: string;
}