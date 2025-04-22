export class CreateModelDraftDto {
    type?: string;
    title?: string;
    company_ifric_id? : string;
    properties: Record<string, any>;
    draft_name: string;
}
