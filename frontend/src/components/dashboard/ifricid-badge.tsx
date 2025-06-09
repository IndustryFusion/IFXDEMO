import { useToast } from "@/hooks/useToast";
import { copyToClipboard } from "@/utility/text-format";
import Image from "next/image";
import { Button } from "primereact/button";

interface IfricIdBadgeProps {
    ifricId: string;
}

export default function IfricIdBadge({ ifricId }: IfricIdBadgeProps) {
    const toast = useToast();
    const formatCompanyId = (id: string) => {
        if (!id) return '';
        const prefix = id.slice(0, 14);
        const lastSeven = id.slice(-7);
        return (
            <span>
                <span >{prefix}</span>
                <span >........</span>
                <span >{lastSeven}</span>
            </span>
        );
    };

    return (
        <Button type="button" className="global-button company_ifric_id_badge" onClick={() => copyToClipboard(ifricId || "", toast)}>
            <Image width={16} height={16} src='/dashboard-images/company_id_icon.svg' alt='company ifric id' />
            <div>{formatCompanyId(ifricId)}</div>
            <Image width={16} height={16} src='/dashboard-images/company_id_copy_icon.svg' alt='company ifric id' />
        </Button>
    )
}