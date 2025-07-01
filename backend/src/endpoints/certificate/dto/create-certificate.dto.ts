export class CreateAssetCertificateDto {
    asset_ifric_id: string;
    expiry: Date;
    privateKey?: string; // Optional for batch processing
}

export class GetAssetCertificateDto {
    asset_ifric_id: string;
    company_ifric_id: string;
}