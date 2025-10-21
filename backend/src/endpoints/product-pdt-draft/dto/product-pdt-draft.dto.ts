export class CreateProductPDTDraftDto {
    type?: string;
    title?: string;
    company_ifric_id? : string;
    properties: Record<string, any>;
    draft_name: string;
    user_email: string;
}