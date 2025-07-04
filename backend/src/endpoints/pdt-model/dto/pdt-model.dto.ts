export class CreatePdtModelDto {
    type: string;
    product_name?: string;
    company_id: string;
    asset_count?: number;
    properties: Record<string, any>;
    live_data?: Record<string, any>;
    relationship?: Record<string, any>;
    archived?: boolean;
    auto_cert?: boolean;
    isPDT?: boolean;
    isDPP?: boolean;
    isRetroFit?: boolean;
    pdt_count?: number;
    user_email?: string;
    import_mode?: string;
    crud_mode?: string;
    meta_data?: Record<string,any>
}

export class UpdatePdtModelDto {
    type?: string;
    product_name?: string;
    company_id?: string;
    asset_count?: number;
    properties?: Record<string, any>;
    archived?: boolean;
    auto_cert?: boolean;
    isPDT?: boolean;
    pdt_count?: number;
    user_email?: string;
    import_mode?: string;
    crud_mode?: string;
    meta_data?: Record<string,any>;
    live_data?: Record<string, any>;
    relationship?: Record<string, any>;
}
