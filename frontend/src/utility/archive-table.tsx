import { Asset } from "@/interfaces/assetTypes";
import { formatString, getTranslationValue } from "./products-table";
import { useTranslation } from "react-i18next";
import { useRouter } from "next/router";
import TruncatedCell from "@/components/model-objects/truncated-cell";

export const productNameBodyTemplate = (rowData: any): React.ReactNode => {
    return (
      <div className="flex align-items-center gap-2">
         {rowData?.properties?.asset_status === "complete" ? (
            <img src="/complete-icon.svg" alt="complete-icon" />
          ) : (
            <img src="/incomplete-icon.svg" alt="incomplete-icon" />
          )}
        {(rowData?.properties?.product_image && rowData.properties?.product_image !== "NULL") ? (
          <img
            src={rowData.properties?.product_image}
            alt="profile-image"
            className="profile-picture"
          />
        ) : (
          <div className="no-product-img">{rowData?.product_name[0]?.toUpperCase()}</div>
        )}
        {/* <p className="overview-black-text">{rowData?.product_name}</p> */}
        <TruncatedCell text={rowData?.product_name} className="tr-text-black" maxWidth="13vw" width="13vw" />
      </div>
    );
  };

  export const assetTypeBodyTemplate = (rowData: Asset): React.ReactNode => {
    const assetType = rowData?.type?.split("/").pop();
    const formattedType= formatString(assetType)
    // return <p className="tr-text">{formattedType}</p>;
    return <TruncatedCell className="tr-text" text={formattedType} maxWidth="10vw" width="10vw" />
  };

  
  export const brandBodyTemplate = (rowData: Asset): React.ReactNode => {
    return (
      <div className="flex align-items-center gap-2">
        {(rowData?.properties?.brand_image && rowData?.properties?.brand_image !== "NULL") ? (
          <img
            src={rowData?.properties?.brand_image}
            alt="profile-image"
            className="profile-picture"
          />
        ) : (
          rowData?.properties["eclass:brand"] && <div className="no-product-img">{rowData?.properties["eclass:brand"][0].toUpperCase()} </div> 
        )}
        {/* <p className="overview-black-text">{getTranslationValue(rowData?.properties["eclass:brand"] ? rowData?.properties["eclass:brand"] : "--")}</p> */}
        <TruncatedCell text={getTranslationValue(rowData?.properties["eclass:brand"] ? rowData?.properties["eclass:brand"] : "--")} maxWidth="11vw" className="overview-black-text" width="11vw"/>
      </div>
    );
  };

  export const skuBodyTemplate = (rowData: Asset): React.ReactNode =>{
    const {stock_keeping_unit} = rowData?.properties;
    const sku = stock_keeping_unit === "NULL" || stock_keeping_unit === undefined ? "--" : stock_keeping_unit;
    return (
    <p className="tr-text">{sku}</p>
  )
  }

  export const productsBodyTemplate =(rowData: Asset): React.ReactNode =>{
    return <p className="tr-text">{rowData?.asset_count}</p>;
  }

  export const certificateBodyTemplate = (rowData: Asset): React.ReactNode => {
    const { t } = useTranslation(["overview", "placeholder"]);
    const router = useRouter();
    return (
      <div>
        {rowData.asset_cert_valid ? 
          <div className="flex align-items-center justify-content-center overview-certified  "
       style={{ color: "white", backgroundColor: "#3874C9", width: "105px",padding:"5px", cursor: "pointer"}}>
             <p className="certified-text">{t("overview:certified")}</p>
             <img 
              className="ml-1"
              src="/certified-icon.svg" alt="certified-icon" />
          </div>
           :
          <p 
            className="overview-cert uncertified-text" 
            style={{ backgroundColor: "#e6e6e6", width: "105px", textAlign: "center" }}
          >
            {t("overview:uncertified")}
          </p>
        }
     </div>
    )
  };