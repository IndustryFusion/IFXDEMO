export class CreateAssetDraftDto {
    type?: string;
    title?: string;
    company_ifric_id? : string;
    properties: {
        product_name: string;
    }
    draft_name:string;
}