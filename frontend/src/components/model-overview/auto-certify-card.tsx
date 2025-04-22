import { InputSwitch } from "primereact/inputswitch";
import "../../styles/auto-certify-card.css";
import Image from "next/image";
import { useEffect } from "react";
import { Toast } from "primereact/toast";
import { Checkbox } from "primereact/checkbox";
import { useTranslation } from "next-i18next";
import { BiImage } from "react-icons/bi";

interface AutoCertifyCardProps {
    checked: boolean;
    setChecked: (value: boolean) => void;
    disabled?: boolean;
    imgUrl: string | null;
    API_URL: string;
    toast: React.RefObject<Toast>;
    format: "asset" | "batch" | "model";
    errorMessage?: string | null;
    autoCertified?: boolean | null;
    nodeSelected: boolean;
}

export default function AutoCertifyCard({ checked, setChecked, disabled, imgUrl, API_URL, toast, format, errorMessage, autoCertified, nodeSelected }: AutoCertifyCardProps) {
    const { t } = useTranslation("asset");
    const title = format === "asset" ? t("auto_certify_product.asset_title") : format === "batch" ? t("auto_certify_product.batch_title") : t("auto_certify_product.model_title");
    const description = format === "asset" ? t("auto_certify_product.asset_description") : format === "batch" ? t("auto_certify_product.batch_description") : t("auto_certify_product.model_description")


    useEffect(() => {
        if (format === "asset") {
            if (!autoCertified && disabled) {
                setChecked(false);
            }
        }
    }, [disabled, autoCertified]);

    return (
        <div className={`auto_certify_card ${nodeSelected ? "" : "blurred"}`}>
            <div className="auto_certify_image_wrapper">
                {imgUrl ? (
                    <img src={imgUrl} alt="Product image" width={138} height={85} className="auto_certify_title_image" />
                ) : (
                    <div className="auto_certify_null_image"><BiImage /></div>
                )}
                {checked && (
                    <div className="auto_certify_product_badge">
                        <Image src="/company_certificate_check.svg" alt="Attention" width={12} height={12} />
                        <div>{t("auto_certify_product.authentic_product")}</div>
                    </div>
                )}
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
            <div> {format === "asset" ? t("auto_certify_product.certify_product") : format === "batch" ? t("auto_certify_product.certify_batch") : t("auto_certify_product.auto_certification")}</div>
            {format !== "model" ? (
                <div className="auto_certify_checkbox_layout">
                    <div>
                        <Checkbox className="global-input-checkbox" checked={checked} inputId="auto-certify-checkbox" onChange={(e) => setChecked(e.checked)} disabled={disabled} />
                        <div>
                            <label htmlFor="auto-certify-checkbox">{format === "asset" ? t("auto_certify_product.product_label") : t("auto_certify_product.batch_label")}</label>
                        </div></div>
                    {disabled && (
                        <div className="auto_certify_error_message">
                            <Image src="/attention_icon_red.svg" alt="Attention" width={12} height={12} />
                            <div>{errorMessage}</div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="auto_certify_switch_layout">
                    <InputSwitch
                        checked={checked}
                        onChange={(e) => setChecked(e.value)}
                        className="global-input-switch"
                        inputId="auto-certify-checkbox"
                        disabled={disabled}
                    />
                        <label htmlFor="auto-certify-checkbox">{checked ? t("auto_certify_product.on") : t("auto_certify_product.off")}</label>
                        <Image src="/attention_icon_red.svg" alt="Attention" width={12} height={12} />
                </div>
            )}
        </div>
    );
}
