import { Asset } from "@/interfaces/assetTypes";
import { useRouter } from "next/router";
import { formatString } from "./products-table";
import moment from "moment";
import TruncatedCell from "@/components/model-objects/truncated-cell";
import axios from "axios";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;
export const getProductName = (productName: any) => {
  if (!productName) return '';

  if (typeof productName === 'string') {
    return productName; // If it's a string, return directly
  } else if (typeof productName === 'object' && !Array.isArray(productName)) {
    // If it's an object, find the first value with `default: true`, else take the first available value
    for (const lang in productName) {
      if (productName[lang]?.default) return productName[lang].value;
    }
    return Object.values(productName)[0]?.value || ''; // Fallback to the first available value
  } else if (Array.isArray(productName)) {
    return productName.join(', '); // If it's an array, join the values
  }

  return ''; // Default fallback
};
  export const productNameBodyTemplate = (rowData: Asset): React.ReactNode => {
  const { properties } = rowData ?? {};
  const productName = getProductName(properties?.product_name);

  return (
    <div className="flex align-items-center gap-2">
      {properties?.asset_status === "complete" ? (
        <img src="/complete-icon.svg" alt="complete-icon" />
      ) : (
        <img src="/incomplete-icon.svg" alt="incomplete-icon" />
      )}

      {properties?.product_image && properties?.product_image !== "NULL" ? (
        <img
          src={properties.product_image}
          alt="profile-image"
          className="profile-picture"
        />
      ) : (
        <div className="no-product-img">{productName?.charAt(0)?.toUpperCase()}</div>
      )}

      {/* <p className="overview-black-text">{productName}</p> */}
      <TruncatedCell text={productName} className="overview-black-text" maxWidth="13vw" width="13vw" />
    </div>
  );
  };
  export const assetTypeBodyTemplate = (rowData: Asset): React.ReactNode => {
    const assetType = rowData?.type?.split("/").pop();
    const formattedType= formatString(assetType)
    // return <p className="tr-text">{formattedType}</p>
    return <TruncatedCell className="tr-text" text={formattedType} maxWidth="10vw" />;
  };

  export const skuBodyTemplate = (rowData: Asset): React.ReactNode =>{
    const {stock_keeping_unit} = rowData?.properties;
    const sku = stock_keeping_unit === "NULL" || stock_keeping_unit === undefined ?"--" : stock_keeping_unit;
    // return (<p className="tr-text">{sku}</p>)
    return <TruncatedCell className="tr-text" text={sku} maxWidth="10vw" />;

  }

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
        {/* <p className="overview-black-text">{rowData?.properties["eclass:brand"] === "NULL" || rowData?.properties["eclass:brand"] === undefined ? "--" : rowData?.properties["eclass:brand"] }</p> */}
        <TruncatedCell text={rowData?.properties["eclass:brand"] === "NULL" || rowData?.properties["eclass:brand"] === undefined ? "--" : rowData?.properties["eclass:brand"] } maxWidth="11vw" className="overview-black-text" />
      </div>
    );
  };

  export const createdAtBodyTemplate = (rowData: Asset): React.ReactNode => {
    const formattedDate = rowData?.created_at? moment(rowData?.created_at).format("DD.MM.YYYY"): "";
    const formattedTime = rowData?.created_at ? moment(rowData?.created_at).format("HH:mm") : "";
    return(
      <p className="tr-text-date-format">
      <span className="tr-text-grey">{formattedDate} </span>
       <span className="tr-created-text">{formattedTime}</span>
    </p>
    );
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


export const getModelDraftByName = async (draftName: string) => {
  try {
    const encodedDraftName = encodeURIComponent(draftName);
    const response = await axios.get(`${BACKEND_API_URL}/model-pdt-draft/get-draft-by-name/${encodedDraftName}`);
    
    return {
      success: true,
      data: Array.isArray(response.data) ? response.data[0] : response.data
    };
  } catch(err) {
    throw err;
  }
}