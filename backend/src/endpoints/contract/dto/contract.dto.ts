export class CreateContractDto {
    asset_type: string;
    contract_name: string;
    consumer_company_name: string;
    data_consumer_company_ifric_id: string;
    contract_type: string;
    contract_clauses: string[];
    data_type: string[];
    interval: number;
    contract_valid_till: Date;
    asset_properties: string[];
    consumer_company_certificate_data: string;
    contract_datetime_string?: Date;
    meta_data?: Record<string,any>;
}

export class UpdateContractDto {
    contract_ifric_id?: string;
    asset_type?: string;
    contract_name?: string;
    consumer_company_name?: string;
    data_consumer_company_ifric_id?: string;
    contract_type?: string;
    contract_clauses?: string[];
    data_type?: string[];
    interval?: number;
    contract_valid_till?: Date;
    asset_properties?: string[];
    consumer_company_certificate_data?: string;
    meta_data?: Record<string,any>;
}
