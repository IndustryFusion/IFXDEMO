import React, { useState } from "react";
import { FiCopy, FiDownload, FiEdit3 } from "react-icons/fi";
import { RiDeleteBinLine } from "react-icons/ri";
import { Asset, AssetDraft } from "@/interfaces/assetTypes";
import "../styles/asset-overview.css"
import { Checkbox } from "primereact/checkbox";
import { NextRouter, useRouter } from "next/router";

import { showToast } from "./toast";
import axios from "axios";
import { useTranslation } from "next-i18next";
import ImportAssetDropdown from "@/components/assetOverview/download-asset";
import TruncatedCell from "@/components/model-objects/truncated-cell";
import { t } from "i18next";

export const formatString = (str?: string): string => {
  if (!str) return ''; // Return an empty string if str is undefined or falsy
  return str
    .replace(/([A-Z])/g, ' $1')
    .replace(/^\s*/, '')
    .replace(/^./, char => char.toUpperCase());
};

export const ifricIdHeader = (t: (key: string) => string): React.ReactNode => {
  return (
    <div className="flex gap-1 align-items-center">
      <p>{t("overview:id")} </p>

    </div>
  );
};

export const productTypeHeader = (
  t: (key: string) => string
): React.ReactNode => {
  return (
    <div className="flex gap-1 align-items-center">
      <p>{t("overview:assetType")} </p>

    </div>
  );
};

export const manufacturerHeader = (
  t: (key: string) => string
): React.ReactNode => {
  return (
    <div className="flex gap-1 align-items-center">
      <p>{t("overview:manufacturer")} </p>
  
    </div>
  );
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

export const productNameHeader = (
  t: (key: string) => string,
  toggleColor?: () => void,
  isBlue?: boolean
) => {
  return (
    <div className="flex gap-1 align-items-center" >
      <p>{t("overview:productName")} </p>
     
    </div>
  );
};
export const draftProductNameHeader = (
  t: (key: string) => string,
  toggleColor?: () => void,
  isBlue?: boolean
) => {
  return (
    <div className="flex gap-1 align-items-center" >
      <p>{t("overview:draftName")} </p>
     
    </div>
  );
};

export const typeHeader =()=>{
  return(
    <div className="flex gap-1 align-items-center">
      <p>{t("overview:label_name")}</p>

    </div>
  )
}

export const brandHeader = (
  t: (key: string) => string,
  toggleColor: () => void,
  isBlue: boolean
) => {
  return (
    <div className="flex gap-1 align-items-center" >
      <p>{t("overview:brand")} </p>

    </div>
  );
};

export const modelTypeHeader = (
  t: (key: string) => string
): React.ReactNode => {
  return (
    <div className="flex gap-1 align-items-center">
      <p>{t("overview:template_name")}</p>

    </div>
  );
};

export const groupIdHeader = (
  t: (key: string) => string
): React.ReactNode => {
  return (
    <div className="flex gap-1 align-items-center">
      <p>{t("overview:grp_id")}</p>

    </div>
  );
};



//all body templates of table

export const modelManufacturerTemplate = (rowData: any): React.ReactNode => {
  return (
    <div className="flex align-items-center h-4rem">
      <p className="m-0 tr-text white-space-nowrap">
        {getTranslationValue(rowData?.properties?.asset_manufacturer_name)}
      </p>
    </div>
  );
};

export const modelProductImageTemplate = (rowData:any)=>{
  return (
  <img
    src={rowData?.properties?.product_icon}
    alt="product_image"
    width={"100px"}
    height={"100px"}
  />)
}
export const modelProductNameTemplate = (rowData: any) => {
  const productName =
    rowData?.properties?.product_name_translations?.english?.value ||
    rowData?.product_name || // Fallback to top-level `product_name`
    "N/A"; // Default value if neither exists

  return <p className="tr-text">{productName}</p>;
};

export const modelTypeTemplate = (rowData:any)=>{
  const formattedType = rowData?.type.replace(/https?:\/\/[^\s]+?\//g, '').replace(/\//g, '-') 
  return <p className="tr-text">{formattedType}</p>; 
}
export const modelProductTypeTemplate = (rowData:any)=>{
  const assetType = rowData?.type?.split("/").pop();
  const formattedType =formatString(assetType)
  return <p className="tr-text">{formattedType}</p>; 
}

export const manufacturerDataTemplate = (rowData: Asset): React.ReactNode => {
  return (
    <div className="flex align-items-center h-4rem">
      <p className="m-0 tr-text white-space-nowrap">
        {getTranslationValue(rowData.asset_manufacturer_name)}
      </p>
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
      {/* <p className="tr-text-black">{rowData.product_name}</p> */}
      <TruncatedCell text={rowData.product_name} className="tr-text-black" maxWidth="13vw" />
    </div>
  );
};

export const groupIdBodyTemplate = (rowData: any): React.ReactNode => {
  const {batch_group_id}= rowData;
  const batchGroupId= batch_group_id === "NULL" || !batch_group_id ? "--" : batch_group_id ;
  return (
  <p className="tr-text-grey">{batchGroupId}</p>
  )
};

export const brandBodyTemplate = (rowData: Asset): React.ReactNode => {
  return (
    <div className="flex align-items-center gap-2">
      {(rowData.brand_image && rowData.brand_image !== "NULL" ) ? (
        <img
          src={rowData.brand_image}
          alt="profile-image"
          className="profile-picture"
        />
      ) : (
        rowData["brand"] && <div className="no-product-img">{rowData["brand"][0].toUpperCase()} </div> 
      )}
      {/* <p className="tr-text-black">{getTranslationValue(rowData["eclass:brand"] ? rowData["eclass:brand"] : "--")}</p> */}
      <TruncatedCell text={getTranslationValue(rowData["brand"] ? rowData["brand"] : "--")} maxWidth="11vw" width="11vw" className="tr-text-black" />
    </div>
  );
};

export const assetTypeBodyTemplate = (rowData: Asset): React.ReactNode => {
  const assetType = rowData?.type?.split("/").pop();
  const formattedType= formatString(assetType)
  // return <p className="tr-text-grey">{formattedType}</p>;
  return <TruncatedCell className="tr-text" text={formattedType} maxWidth="10vw" />
};

export const serialNumberBodyTemplate = (rowData: Asset): React.ReactNode => {
  const {asset_serial_number} = rowData ?? {};
  const serialNumber =  asset_serial_number === "NULL" || asset_serial_number === undefined ? "--" : asset_serial_number;
  return (<p className="tr-text">{serialNumber}</p>)
};

export const batchNumberBodyTemplate = (rowData: Asset): React.ReactNode => {
  return <p className="tr-text-grey">{rowData?.batch_number === "NULL" ? "--" : rowData?.batch_number  }</p>;
};

export const createdAtBodyTemplate = (rowData: Asset): React.ReactNode => {
  if (!rowData?.creation_date || rowData?.creation_date === "NULL" || rowData?.creation_date === undefined ){ 
    return "--"
  };

  const [date, time] = rowData.creation_date.split(' '); // Split into date and time
  const formattedTime = time?.slice(0, 5); // Extract only HH:MM

  return (
    <p className="tr-text-date-format">
      <span className="tr-text-grey">{date} </span>
       <span className="tr-created-text">{formattedTime}</span>
    </p>
  );
};

export const certificateBodyTemplate = (rowData: Asset, t: (key: string) => string, router: any): React.ReactNode => {
  // const { t } = useTranslation(["overview", "placeholder"]);
  // const router = useRouter();
  return (
    <div>
      {rowData.asset_cert_valid ? 
        <div className="flex align-items-center justify-content-center overview-certified  "
        onClick={(e)=> { e.stopPropagation(); router.push("/certificates?asset_ifric_id=" + rowData.id)}} style={{ color: "white", backgroundColor: "#3874C9", width: "105px",padding:"5px", cursor: "pointer"}}>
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

export const typeBodyTemplate = (rowData: any):React.ReactNode =>{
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

export const tagBodyTemplate = (rowData: any) => {
  return <div style={{ display: "flex", gap: 4 }}>
      <span key="pdt">
        <span className="flag-text">{rowData.tag}</span>
      </span>
  </div>;
};

export const checkboxContainer = (
  t: any,
  assetsSelected: Asset[] & AssetDraft[],
  showAssetSelected: boolean,
  setSelectedAssets: React.Dispatch<React.SetStateAction<Asset[]>>,
  assetsData: Asset[],
  setDeleteDialog: React.Dispatch<React.SetStateAction<boolean>>,
  setDeleteAllDialog: React.Dispatch<React.SetStateAction<boolean>>,
  setSelectedDeleteId: React.Dispatch<React.SetStateAction<string | null>>,
  setSelectedDeleteName: React.Dispatch<React.SetStateAction<string | null>>,
  setCloneDialog?: React.Dispatch<React.SetStateAction<boolean>>,
  setSelectedClone?: React.Dispatch<React.SetStateAction<Asset | null>>,
  active?: string,
  router?: any,
  setIsAssetClone?: React.Dispatch<React.SetStateAction<boolean>>,
  setUnArchiveDialogVisible?: React.Dispatch<React.SetStateAction<boolean>>,
  setUnArchiveAllDialogVisible?: React.Dispatch<React.SetStateAction<boolean>>,
  setSelectedArchiveId?: React.Dispatch<React.SetStateAction<string>>
): React.ReactNode | null => {

  
  
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedAssets([...assetsData]); // Set to assetsData when checked
    } else {
      setSelectedAssets([]); // Set to empty array when unchecked
    }
  };

  const handleCloneClick = () => {
    if (setCloneDialog && setSelectedClone && setIsAssetClone) { 
      setCloneDialog(true);
      setIsAssetClone(true);
      setSelectedClone(assetsSelected[0]);
    }
  }

  const handleEditClick = () => {
    router.push(`/asset/edit/${assetsSelected[0].id}`);
  }

  const handleAddAsset = () => {
    router.push(`/asset/create/create-pdt`);
  }

  const handleDashboard = () => {
    router.push('/dashboard');
  }

  const handleDeleteAssetById = () => {
    if(active == "Assets" || active == "Archive") {
      setDeleteDialog(true);
      setSelectedDeleteId(assetsSelected[0].id);
      setSelectedDeleteName(assetsSelected[0].product_name)
    } else if(active == "Draft") {
      setDeleteDialog(true);
      setSelectedDeleteId(assetsSelected[0]._id);
      setSelectedDeleteName(assetsSelected[0].draft_name);
    }
  }

  const handleUnArchiveAssetById = () => {
    if(setUnArchiveDialogVisible && setSelectedArchiveId) {
      setUnArchiveDialogVisible(true);
      setSelectedArchiveId(assetsSelected[0].id);
    }
  }


  if (!showAssetSelected) {
    return null; // Early return if showSelectedAsset is false
  } else if (assetsSelected.length > 0) {
    
    return (
      <>
        <div className={`flex checkbox-container batches-checkbox-container ${active === "Archive" ? "archive-class" : ""}`}>
          <div>
            {assetsSelected?.length > 0 ? (
              <div className="flex align-items-center">
               <Checkbox 
               className="select-all-checkbox mr-2"
               checked={assetsSelected.length>0}
               onChange={handleCheckboxChange}
               />
                <span>{assetsSelected?.length} {t("overview:products_select_text")}</span>
              </div>
            ) : null}
          </div>
          <div>
            {active == "Assets" ?
              (assetsSelected?.length > 1 ? 
                (
                  <div className="image-hover">
                    <RiDeleteBinLine className="mr-4 delete-checkbox-container" onClick={() => setDeleteAllDialog(true)}/>
                    <ImportAssetDropdown 
                    assetsSelected={assetsSelected}
                
                    />
                  </div>
                ) : (
                  <div className="image-hover">
                    <img src="/add.svg" alt="add-icon" className="mr-4" onClick={() => handleAddAsset()}/>
                    <img src="/card-view.svg" alt="card-icon" className="mr-4" onClick={() => handleDashboard()} /> 
                    <FiEdit3 className="mr-4" onClick={() => handleEditClick()}/>
                    <FiCopy className="mr-4" onClick={() => handleCloneClick()}/>
                    <RiDeleteBinLine className="mr-4 delete-checkbox-container" onClick={() => handleDeleteAssetById()}/>
                    <ImportAssetDropdown 
                    assetsSelected={assetsSelected}
                    />
                  </div>
                )
              ) 
              : (active == "Draft" ?
              (assetsSelected?.length > 1 ? 
                (
                  <div className="draft-toolbar-icons">
                    {/* <img src="/add.svg" alt="add-icon" className="mr-4" onClick={() => handleAddAsset()} />
                    <img src="/card-view.svg" alt="card-icon" className="mr-4" onClick={() => handleDashboard()} />
                    <img src="/close-alerts.svg" alt="close-icon" className="mr-4" />   
                    <img src="/move.svg" alt="move-icon" className="mr-4" /> */}
                    <RiDeleteBinLine className="mr-4 delete-checkbox-container" onClick={() => setDeleteAllDialog(true)}/>
                    {/* <ImportAssetDropdown 
                    assetsSelected={assetsSelected}
                    /> */}
                  </div>
                ) : (
                  <div className="draft-toolbar-icons">
                    {/* <img src="/add.svg" alt="add-icon" className="mr-4" onClick={() => handleAddAsset()}/>
                    <img src="/card-view.svg" alt="card-icon" className="mr-4" onClick={() => handleDashboard()} />
                    <img src="/close-alerts.svg" alt="close-icon" className="mr-4" />   
                    <FiEdit3 className="mr-4" onClick={() => handleEditClick()}/>
                    <FiCopy className="mr-4" onClick={() => handleCloneClick()}/>       
                    <img src="/move.svg" alt="move-icon" className="mr-4" /> */}
                    <RiDeleteBinLine className="mr-4 delete-checkbox-container" onClick={() => handleDeleteAssetById()}/>
                    {/* <ImportAssetDropdown 
                    assetsSelected={assetsSelected}
                    /> */}
                  </div>
                )
              )
              :
              (assetsSelected?.length > 1 && setUnArchiveAllDialogVisible ? 
                (
                  <div className="image-hover draft-toolbar-icons">
                    <RiDeleteBinLine className="mr-4 delete-checkbox-container" onClick={() => setDeleteAllDialog(true)}/>
                    <img src="/menu-model/unarchive-checkbox-icon.svg" alt="unarchive-icon" className="mr-4" onClick={() => setUnArchiveAllDialogVisible(true)} />
                  </div>
                ) : (
                  <div className="image-hover draft-toolbar-icons">
                    <RiDeleteBinLine className="mr-4 delete-checkbox-container" onClick={() => handleDeleteAssetById()}/>
                    <img src="/menu-model/unarchive-checkbox-icon.svg" alt="unarchive-icon" className="mr-4" onClick={() => handleUnArchiveAssetById()} />
                  </div>
                )
              ))
            }
          </div>
          <div>
            <p style={{marginTop:"3px"}}>{t("overview:esc_text")}</p>
          </div>
        </div>
      </>
    );
  }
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

export const filterAssets = (
  sortedassets: any,
  selectedFilters: { [key: string]: { [key: string]: boolean } },
  activeTab?:string
): any => {
  const noFiltersSelected =
    Object.keys(selectedFilters).length === 0 ||
    Object.values(selectedFilters).every((filter) =>
      Object.values(filter).every((value) => value === false)
    );

  if (noFiltersSelected) {
    return sortedassets;
  }

  const finalFilter = Object.fromEntries(
    Object.entries(selectedFilters).filter(([_, value]) =>
      Object.values(value).some((isEnabled) => isEnabled === true)
    )
  );

  return sortedassets.filter((asset: Asset) => {
    return Object.keys(finalFilter).every((filterCategory) => {
      const filters = finalFilter[filterCategory];

      return Object.keys(filters).some((filterKey) => {
        const isFilterEnabled = filters[filterKey];
        if (isFilterEnabled) {
          if (filterCategory === "label") {
          if (filterKey === "PDT") {
              return asset.isPDT === true && asset.isDPP === false;
          }
          if (filterKey === "DPP") {
              return asset.isDPP === true && asset.isPDT === false;
          }
          if (filterKey === "BOTH") {
              return asset.isPDT === true && asset.isDPP === true;
          }
      }
          if (
            (filterCategory === "type" && asset.type?.split("/").pop() === filterKey) ||
            String(asset[filterCategory]) === String(filterKey) || (asset.properties && String(asset.properties[filterCategory]) === String(filterKey))
          ) {
            return true;
          }
        }
        return false;
      });
    });
  });
  
};

export const copyToClipboard = async (text: string,toast:any) => {
  try {
    await navigator.clipboard.writeText(text);
    showToast(toast, "success", "Copied", "IFRIC ID copied to clipboard");
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      showToast(toast, "error", "Error", error.response?.data.message);
    } else {
      showToast(toast, "error", "Error", "Failed to copy text");
    }
  }
};
