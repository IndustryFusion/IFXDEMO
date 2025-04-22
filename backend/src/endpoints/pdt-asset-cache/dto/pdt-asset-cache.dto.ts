export class CreatePdtAssetCacheDto {
    company_ifric_id: string;
    product_name: string;
    product_image: string;
    type:  string;
    asset_status:  string;
    brand_image: string;
    brand: string;
    id: string;
    batch_number: string;
    creation_date: string;
    asset_cert_valid: boolean;
    printed: boolean;
    isRetroFit?: boolean;
    isNewPdt?: boolean;
    isGateway?: boolean;
    isServer?: boolean;
    ownerCompany?: Record<string,any> | string;
    manufacturerCompany?: Record<string,any> | string;
    meta_data?: Record<string,any>;
    _id?: string; 
}

export class UpdatePdtAssetCacheDto {   
    product_name?: string;
    product_image?: string;
    asset_status?:  string;
    brand_image?: string;
    brand?: string;
    batch_number?: string;
    asset_cert_valid?: boolean;
    printed?: boolean;
    isRetroFit?: boolean;
    isNewPdt?: boolean;
    isGateway?: boolean;
    isServer?: boolean;
    ownerCompany?: Record<string,any>;
    manufacturerCompany?: Record<string,any>;
    meta_data?: Record<string,any>;
}