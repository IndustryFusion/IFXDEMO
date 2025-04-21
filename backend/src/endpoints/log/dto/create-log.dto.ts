export class CreateLogDto {
    company_ifric_id: string;
    user_email: string;
    import_mode: string;
    crud_mode: string;
    started_at: Date;
    ended_at: Date;
    total_assets_passed: number;
    total_assets_failed: number;
    log_details: string[];
    unique_identifier?: string;
}
