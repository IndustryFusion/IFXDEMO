export class CreatePdtModelDto {
    type: string;
    product_name?: string;
    company_id: string;
    asset_count?: number;
    properties: Record<string, any>;
    archived?: boolean;
    auto_cert?: boolean;
    pdt_flag?: boolean;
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
    pdt_flag?: boolean;
    pdt_count?: number;
    user_email?: string;
    import_mode?: string;
    crud_mode?: string;
    meta_data?: Record<string,any>
}
