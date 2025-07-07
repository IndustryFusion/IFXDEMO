export class CreateModelPdtDraftDto {
    type?: string;
    title?: string;
    company_ifric_id? : string;
    created_at?:Date;
    properties: Record<string, any>;
    draft_name: string;
}
