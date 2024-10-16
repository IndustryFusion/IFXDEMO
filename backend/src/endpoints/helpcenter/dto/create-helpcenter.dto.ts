export class CreateHelpcenterDto {
    "company_id": string;
    "user_email": string;
    "user_name": string;
    "email": string;
    "summary": string;
    "description": string;
    "ticket_status": string;
}

export class GetUserIssuesDto {
    "company_id": string;
    "active": boolean;
}
