import { getFileByNameUtil } from "@/utility/form-util";
import Image from "next/image";
import { Toast } from "primereact/toast";
import { useEffect, useState } from "react";
import { BiImage } from "react-icons/bi";
import "../../styles/product-model-card.css"
import Link from "next/link";
import { useTranslation } from "next-i18next";

interface ProductModelCardProps {
    API_URL: string;
    toast: React.RefObject<Toast>;
    format: "asset" | "batch" | "model";
    modelData: any;
    companyCertified?: boolean;
    nodeSelected: boolean;
    modelName: string | null;
}

export default function ProductModelCard({ API_URL, toast, format, modelData, companyCertified, nodeSelected, modelName }: ProductModelCardProps) {
    const { t } = useTranslation("asset");

    const getProductName = (value: string): string => {
        if (!value || value === 'object') return "";
        const extractedValue = value.split('/').pop() || "";
        const formattedName = extractedValue.replace(/([a-z])([A-Z])/g, '$1 $2');
        return formattedName.replace(/\b\w/g, (char) => char.toUpperCase());
    }

    if(!modelData){
        return (
            <></>
        )
    }

    return (
        <div className={`product_model_card ${nodeSelected ? "" :  "blurred"}`}>
            <div className="product_model_card_image_wrapper">
                {modelData.product_image && modelData.product_image !== "NULL" ? (
                    <img src={modelData.product_image} alt="Product image" width={138} height={85} className="product_model_title_image" />
                ) : (
                    <div className="product_model_null_image"><BiImage /></div>
                )}
            </div>
            <div className="product_model_card_type">{getProductName(modelData.type)}</div>
            <div className="product_model_card_title">{modelData?.product_name?.english?.value || modelData?.product_name?.English?.value || modelData?.product_name?.value || ""}
            </div>
            <div className="product_model_logo_wrapper">
                {companyCertified && (
                    <Image src="/company_certificate_check.svg" className="product_model_logo_verified" alt="Attention" width={18} height={18} />
                )}
                {modelData.brand_image && modelData.brand_image !== "NULL" ? (
                    <img src={modelData.brand_image} alt="Brand image" width={56} height={56} className="product_model_logo_image" />
                ) : (
                    <div className="product_model_logo_null_image"><BiImage /></div>
                )}
            </div>
            <div className="product_model_data_brand">{modelData["eclass:brand"] ?? ""}</div>
            <div className="product_model_data_brand_address">{modelData.brand_address ?? ""}</div>
            <Link className="product_model_card_link" href={`/model-object/edit/${modelName}`} >{t("product_model_card.change_model")}</Link>
        </div>
    )
}