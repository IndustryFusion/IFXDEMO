import { Asset } from "@/interfaces/assetTypes";
import { useRouter } from "next/router";
import { formatString } from "./assetTable";

export const productNameHeader = (
    t: (key: string) => string,
    toggleColor: () => void,
    isBlue: boolean
  ) => {
    return (
      <div className="flex gap-1 align-items-center" >
        <p>{t("overview:productName")} </p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

  export const productTypeHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:assetType")} </p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

  export const batchNumberHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:batch")} </p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };
  
  export const createdHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:created")} </p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };
  
  export const certificateHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:certificate")} </p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

  export const brandOwnerHeader = (
    t: (key: string) => string,
    toggleColor: () => void,
    isBlue: boolean
  ) => {
    return (
      <div className="flex gap-1 align-items-center" >
        <p>{t("overview:brand")} </p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

  export const ifricIdHeader = (t: (key: string) => string): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:id")} </p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };


  export const productNameBodyTemplate = (rowData: Asset): React.ReactNode => {
    return (
      <div className="flex align-items-center gap-2">
         {rowData?.asset_status === "complete" ? (
            <img src="/complete-icon.svg" alt="complete-icon" />
          ) : (
            <img src="/incomplete-icon.svg" alt="incomplete-icon" />
          )}
        {(rowData.product_image && rowData.product_image !== "NULL") ? (
          <img
            src={rowData.product_image}
            alt="profile-image"
            className="profile-picture"
          />
        ) : (
          <div className="no-product-img">{rowData.product_name[0].toUpperCase()}</div>
        )}
        <p className="overview-black-text">{rowData.product_name}</p>
      </div>
    );
  };

  export const assetTypeBodyTemplate = (rowData: Asset): React.ReactNode => {
    const assetType = rowData?.type?.split("/").pop();
    const formattedType= formatString(assetType)
    return <p className="tr-text">{formattedType}</p>;
  };

  export const brandBodyTemplate = (rowData: Asset): React.ReactNode => {
    return (
      <div className="flex align-items-center gap-2">
        {(rowData.brand_image && rowData.brand_image !== "NULL") ? (
          <img
            src={rowData.brand_image}
            alt="profile-image"
            className="profile-picture"
          />
        ) : (
          rowData.brand_owner && <div className="no-product-img">{rowData.brand_owner[0].toUpperCase()} </div> 
        )}
        <p className="overview-black-text">{getTranslationValue(rowData.brand_owner ? rowData.brand_owner : "NULL")}</p>
      </div>
    );
  };
  
  

  export const batchNumberBodyTemplate = (rowData: Asset): React.ReactNode => {
    return <p className="tr-text">{rowData?.batch_number}</p>;
  };
  
  export const createdAtBodyTemplate = (rowData: Asset): React.ReactNode => {
    return <p className="tr-text">{rowData?.creation_date}</p>;
  };
  
  export const certificateBodyTemplate = (rowData: Asset): React.ReactNode => {
    const router = useRouter();
    return (
      <div>
        {rowData?.asset_cert_valid ? 
          <p 
            className="overview-cert" 
            style={{ color: "white", backgroundColor: "#3874C9", width: "85px" }}
            >
              Certified
          </p>
        :
          <p 
            className="overview-cert" 
            style={{color: "black", backgroundColor: "#eae7e7", width: "100px" }}
          >
            Uncertified
          </p>
        }
        
      </div>
    )
  };
  export const getTranslationValue = (field: any): string => {
    if (!field) return '';
    
    if (typeof field === 'object') {
      const defaultTranslation = Object.entries(field).find(([_, trans]: [string, any]) => trans.default);
      if (defaultTranslation) {
        return defaultTranslation[1].value;
      }
      const firstTranslation = Object.values(field)[0];
      return firstTranslation?.value || '';
    }
    
    return field;
  };