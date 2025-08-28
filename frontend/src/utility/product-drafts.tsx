import moment from "moment";
import { formatString } from "./products-table";
import { Asset } from "@/interfaces/assetTypes";
import axios from "axios";
import TruncatedCell from "@/components/model-objects/truncated-cell";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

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

export const draftProductNameTemplate = (rowData: Asset): React.ReactNode => {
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
  export const typeBodyTemplatePdtDraft = (rowData: any):React.ReactNode =>{
    const isPDT   = rowData.isPDT ?? false;
    const isDPP = rowData.isDPP ?? false;
    const badges: React.ReactNode[] = [];
  
    if (isPDT) {
      badges.push(
        <span key="pdt" className="ifx-pdt-flag">
          <span className="flag-text">PDT</span>
        </span>
      );
    }
  
    if (isDPP) {
      badges.push(
        <span key="dpp" className="ifx-dpp-flag">
          <span className="flag-text">DPP</span>
        </span>
      );
    }
  
    return <div style={{ display: "flex", gap: 4 }}>{badges}</div>;
  }
  export const serialNumberBodyTemplate = (rowData: Asset): React.ReactNode => {
    const {asset_serial_number} = rowData?.properties;
    const serialNumber =  asset_serial_number === "NULL" || asset_serial_number === undefined ?"--" : asset_serial_number;
    return (<p className="tr-text">{serialNumber}</p>)
  };
  
  export const serialNumberHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:serialNumber")} </p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

export const draftAssetTypeBodyTemplate = (rowData: Asset): React.ReactNode => {
    const assetType = rowData?.type?.split("/").pop();
    const formattedType= formatString(assetType)
    // return <p className="tr-text">{formattedType}</p>;
    return <TruncatedCell text={formattedType}className="tr-text" maxWidth="10vw" />
  };
  
export const draftBrandBodyTemplate = (rowData: Asset): React.ReactNode => {
    const brand_image = rowData?.properties?.brand_image;
    const brand = rowData?.properties?.["eclass:brand"];  
    return (
      <div className="flex align-items-center gap-2">
        {(brand_image && brand_image !== "NULL") ? (
          <img
            src={brand_image}
            alt="profile-image"
            className="profile-picture"
          />
        ) : (
          brand && <div className="no-product-img">{brand[0].toUpperCase()} </div> 
        )}
        {/* <p className="tr-text">{brand ==="NULL" || brand === undefined ? "--" : brand}</p> */}
        <TruncatedCell text={brand ==="NULL" || brand === undefined ? "--" : brand} maxWidth="11vw" className="overview-black-text" width="11vw"/>
      </div>
    );
  };

export const draftBatchNumberBodyTemplate = (rowData: Asset): React.ReactNode => {
  const { batch_number}= rowData?.properties;
    return( <p className="tr-text">{batch_number ==="NULL" || batch_number === undefined ? "--" : batch_number}</p>);
  };
  
  export const createdAtBodyTemplate = (rowData: Asset): React.ReactNode => {
    const formattedDate = rowData?.created_at? moment(rowData.created_at).format("DD.MM.YYYY"): "";
    const formattedTime = rowData?.created_at ? moment(rowData.created_at).format("HH:mm") : "";
    return(
      <p className="tr-text-date-format">
      <span className="tr-text-grey">{formattedDate} </span>
       <span className="tr-created-text">{formattedTime}</span>
    </p>
    );
  };

export const deleteAssetDraftByName = async (company_ifric_id: string, draftName: string) => {
  try {
    return await axios.delete(`${BACKEND_API_URL}/asset-draft/delete-draft-by-name/${company_ifric_id}/${draftName}`, {
      headers: {
        "Content-Type": "application/json",
      },
    })
  } catch(err) {
    throw err;
  }
}

export const deleteModelDraftByName = async (company_ifric_id: string, draftName: string) => {
  try {
    //console.log("draftName ",draftName);
    return await axios.delete(`${BACKEND_API_URL}/model-draft/delete-draft-by-name/${company_ifric_id}/${draftName}`, {
      headers: {
        "Content-Type": "application/json",
      },
    })
  } catch(err) {
    throw err;
  }
}

export const deleteSelectedAssetDrafts = async (data: Record<string,any>) => {
  try {
    return await axios.delete(`${BACKEND_API_URL}/asset-draft/delete-selected-asset-draft`, 
      {
      data,
      headers: {
        "Content-Type": "application/json",
      },
    })
  } catch(err) {
    throw err;
  }
}

export const deleteSelectedModelDrafts = async (data: Record<string,any>) => {
  try {
    return await axios.delete(`${BACKEND_API_URL}/model-draft/delete-selected-model-draft`, 
      {
      data,
      headers: {
        "Content-Type": "application/json",
      },
    })
  } catch(err) {
    throw err;
  }
}

export const getAssetDraftByName = async (draftName: string) => {
  try {
    console.log("draftName ",draftName)
    return await axios.get(`${BACKEND_API_URL}/product-pdt-draft/get-draft-by-name/${draftName}`, 
      {
      headers: {
        "Content-Type": "application/json",
      },
    })
  } catch(err) {
    throw err;
  }
}

export const extractFirstDraft = (res: any) => {
  if (!res) return null;


  if (Array.isArray(res?.data)) return res.data[0] ?? null;

  if (res?.data && typeof res.data === 'object' && !Array.isArray(res.data)) return res.data;

  if (typeof res === 'object' && !Array.isArray(res) && res?._id) return res;

  if (Array.isArray(res)) return res[0] ?? null;

  return null;
};



export const updateBodyProductDraft = (props: Record<string, any> = {}) => {
  const disallowed = new Set(['metaData', 'meta_data', 'type', '_id', '__v','company_id']);
  return Object.fromEntries(
    Object.entries(props).filter(([k]) => !disallowed.has(k))
  );
};

export const getModelDraftTypes = async (company_ifric_id: string) => {
  try {
    const response = await axios.get(`${BACKEND_API_URL}/model-pdt-draft/get-unique-types/${company_ifric_id}`);
    return response.data;
  } catch (err) {
    throw err;
  }
};

export const getAssetDraftTypes = async (company_ifric_id: string) => {
  try {
    const response = await axios.get(
      `${BACKEND_API_URL}/product-pdt-draft/get-unique-types/${company_ifric_id}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (err) {
    throw err;
  }
};