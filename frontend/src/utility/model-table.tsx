import { Asset } from "@/interfaces/assetTypes";
import { useRouter } from "next/router";



export const formatString = (str?: string): string => {
  if (!str) return ''; // Return an empty string if str is undefined or falsy
  return str
    .replace(/([A-Z])/g, ' $1')
    .replace(/^\s*/, '')
    .replace(/^./, char => char.toUpperCase());
};

export const productNameHeader = (
    t: (key: string) => string,
    toggleColor: () => void,
    isBlue: boolean
  ) => {
    return (
      <div className="flex gap-1 align-items-center" >
        <p className="m-0">{t("overview:productName")} </p>

      </div>
    );
  };

  export const productTypeHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p className="m-0">{t("overview:assetType")} </p>

      </div>
    );
  };

  export const batchNumberHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p className="m-0">{t("overview:batch")} </p>

      </div>
    );
  };
  
  export const createdHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p className="m-0">{t("overview:created")} </p>

      </div>
    );
  };

  export const skuHeader =()=>{
    return (
      <div className="flex gap-1 align-items-center">
        <p className="m-0">SKU</p>
     
      </div>
    );
  }
  export const ProductsHeader  = (
    t: (key: string) => string
  ) => {
    return (
      <div className="flex gap-1 align-items-center">
        <p className="m-0">{t("overview:second_header_text")} </p>
   
      </div>
    );
  }

  export const PdtHeader  = (
    t: (key: string) => string
  ) => {
    return (
      <div className="flex gap-1 align-items-center">
        <p className="m-0">PDT</p>

      </div>
    );
  }
  
  export const certificateHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p className="m-0">{t("overview:certificate")} </p>
 
      </div>
    );
  };

  export const brandHeader = (
    t: (key: string) => string,
    toggleColor: () => void,
    isBlue: boolean
  ) => {
    return (
      <div className="flex gap-1 align-items-center" >
        <p className="m-0">{t("overview:brand")} </p>
       
      </div>
    );
  };

  export const ifricIdHeader = (t: (key: string) => string): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p className="m-0">{t("overview:id")} </p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };


  export const productNameBodyTemplate = (rowData: Asset|undefined): React.ReactNode => {  
    return (
      <div className="flex align-items-center gap-2">
         {rowData?.asset_status === "complete" ? (
            <img src="/complete-icon.svg" alt="complete-icon" />
          ) : (
            <img src="/incomplete-icon.svg" alt="incomplete-icon" />
          )}
        {(rowData?.product_image && rowData.product_image !== "NULL") ? (
          <img
            src={rowData.product_image}
            alt="profile-image"
            className="profile-picture"
          />
        ) : (
          <div className="no-product-img">{rowData?.product_name[0]?.toUpperCase()}</div>
        )}
        <p className="overview-black-text">{rowData?.product_name}</p>
      </div>
    );
  };
  export const FlagHeader = () => <>Label Name</>
  export const assetTypeBodyTemplate = (rowData: any): React.ReactNode => {
    const assetType = rowData?.modelObject?.type?.split("/").pop();
    const formattedType= formatString(assetType)
    return <p className="tr-text">{formattedType}</p>;
  };

  export const pdtFlagBodyTemplate = (rowData: any) => {
    const isPdt = Boolean(rowData?.modelObject?.pdt_flag);
  
    return (
      <div className={isPdt ? "ifx-pdt-flag" : "ifx-dpp-flag"}>
        <span className="flag-text">
          {isPdt ? "PDT" : "DPP"}
        </span>
      </div>
    );
  };
  export const flagBodyTemplate = (rowData: any) => {

    const isNewPdt   = rowData.isNewPdt   ?? false;
    const isRetroFit = rowData.isRetroFit ?? false;
  
    const badges: React.ReactNode[] = [];
  

    if (isNewPdt && !isRetroFit) {
      badges.push(
        <span key="pdt" className="ifx-pdt-flag">
          <span className="flag-text">PDT</span>
        </span>,
        <span key="dpp" className="ifx-dpp-flag">
          <span className="flag-text">DPP</span>
        </span>
      );
    }
  

    if (isNewPdt && isRetroFit) {
      badges.push(
        <span key="pdt" className="ifx-pdt-flag">
          <span className="flag-text">PDT</span>
        </span>
      );
    }
  
    if (!isNewPdt && !isRetroFit) {
      badges.push(
        <span key="dpp" className="ifx-dpp-flag">
          <span className="flag-text">DPP</span>
        </span>
      );
    }
  
    return <div style={{ display: "flex", gap: 4 }}>{badges}</div>;
  };
  
  export const created = (rowData: any): React.ReactNode => {
    const iso = rowData?.modelObject?.meta_data?.created_at as string | undefined;
    if (!iso) return null;
  

    const [datePart, timePartRaw] = iso.split("T");
    const timePart = timePartRaw?.slice(0, 8) ?? "";        
  
    return (
      <p className="tr-text">

        <span style={{ color: "#475467" }}>{datePart}</span>{" "}

        <span style={{ color: "#98A2B3" }}>{timePart}</span>
      </p>
    );
  };
  

  export const skuBodyTemplate = (rowData: Asset): React.ReactNode =>{
    const {stock_keeping_unit}=rowData?.modelObject?.properties ?? {};
    return (
    <p className="tr-text">{stock_keeping_unit==="NULL" || stock_keeping_unit===undefined ? "--" :stock_keeping_unit }</p>
  )
  }
  export const skuBodyTemplate1 = (rowData: any): React.ReactNode =>{
    const {stock_keeping_unit}=rowData ?? {};
    return (
    <p className="tr-text">{stock_keeping_unit==="NULL" || stock_keeping_unit===undefined ? "--" :stock_keeping_unit }</p>
  )
  }
  export const productsBodyTemplate =(rowData: Asset): React.ReactNode =>{
    return <p className="tr-text">{rowData?.total_assets}</p>;
  }
  export const productsBodyTemplate1 =(rowData: any): React.ReactNode =>{
    return <p className="tr-text">{rowData?.total_assets}</p>;
  }
  export const created1 = (rowData: any): React.ReactNode => {
    const raw = rowData?.creation_date as string | undefined;      
    if (!raw) return null;
  
    const [datePart, timePart] = raw.split(" ");               
  
    return (
      <p className="tr-text">
   
        <span style={{ color: "#475467" }}>{datePart}</span>{" "}
  
        <span style={{ color: "#98A2B3" }}>{timePart}</span>
      </p>
    );
  };
  

  export const brandBodyTemplate = (rowData: Asset| undefined): React.ReactNode => {
    return (
      <div className="flex align-items-center gap-2">
        {(rowData?.modelObject?.properties?.brand_image && rowData?.modelObject?.properties?.brand_image !== "NULL") ? (
          <img
            src={rowData?.modelObject?.properties?.brand_image}
            alt="profile-image"
            className="profile-picture"
          />
        ) : (
          rowData?.modelObject?.properties["eclass:brand"] && <div className="no-product-img">{rowData?.modelObject?.properties["eclass:brand"][0].toUpperCase()} </div> 
        )}
        <p className="overview-black-text">{getTranslationValue(rowData?.modelObject?.properties["eclass:brand"] ? rowData?.modelObject?.properties["eclass:brand"] : "--")}</p>
      </div>
    );
  };

  
  export const createdAtBodyTemplate = (rowData: Asset): React.ReactNode => {
    return <p className="tr-text">{rowData?.modelObject?.properties?.creation_date}</p>;
  };
  
  export const certificateBodyTemplate = (rowData: Asset): React.ReactNode => {
    const router = useRouter();
    return (
      <div>
        {rowData?.modelObject?.properties?.asset_cert_valid ? 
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
    if(field === "NULL" || field === undefined){
      return "--"
    }
    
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