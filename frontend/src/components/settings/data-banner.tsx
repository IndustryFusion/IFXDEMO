import Image from "next/image";
import { useTranslation } from "next-i18next";

const handleRoute = () => {
    window.open('https://platform.ifric.org/', '_blank');
}


export default function DataBanner() {
 const { t } = useTranslation(["settings"]);
    return (
        <div className="edit_profile_banner">
            <div>{t("settings:data_fetch")}</div>
            <button className="edit_profile_button" onClick={handleRoute}>
                <div>{t("settings:manage_acc")}</div>
                <Image src="/settings/open_new_window.svg" alt="Open new window" width={16} height={16} />
            </button>
        </div>
    )
}