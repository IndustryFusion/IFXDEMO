import { updatePopupVisible } from "./update-popup";
import { getAccessGroup } from "@/utility/indexed-db";
import api from "./jwt";
import { formatString } from "./products-table";
import { Checkbox } from "primereact/checkbox";
import { RiDeleteBinLine } from "react-icons/ri";
import { Batch } from "@/interfaces/batchesTypes";
import { mapBackendDataToAssetByID } from "./asset";
import moment from "moment";
const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;

export const getCompanyIfricId = async (): Promise<string> => {
    try {
      const accessGroup = await getAccessGroup();
      return accessGroup?.company_ifric_id || "";
    } catch (error) {
      return "";
    }
  };

export  const fetchBatches = async () => {
    try {
      const companyIfricId = await  getCompanyIfricId()
      const response = await api.get(BACKEND_API_URL + "/batch-cache/get-unarchived-company-batches/"+ `${companyIfricId}` , {
        headers: {
          "Content-Type": "application/ld+json",
            "Accept": "application/ld+json"
            }
      });
      const responseData = response.data; 
      return responseData;
      } catch (error: any) {
        if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
      }
  };

  export const fetchArchiveBatches = async()=>{
    try {
      const companyIfricId = await  getCompanyIfricId()
      const response = await api.get(BACKEND_API_URL + "/batch-cache/get-archived-company-batches/"+ `${companyIfricId}` , {
        headers: {
          "Content-Type": "application/ld+json",
            "Accept": "application/ld+json"
            }
      });
      const responseData = response.data; 
      return responseData;
      } catch (error: any) {
        if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
      }
  }

  export const archiveBatch = async (company_ifric_id: string, batch_number: string) => {
    try {
      const indexedDbData = await getAccessGroup();
      return await api.patch(
        BACKEND_API_URL + `/batch-cache/archive/${company_ifric_id}/${batch_number}`,{
          user_email: indexedDbData.user_email
        },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        }
      );
    } catch(error: any) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
    }
  }

  export const archiveSelectedBatches = async (company_ifric_id: string, batchNumbers: string[]) => {
    try {
      const indexedDbData = await getAccessGroup();
      return await api.patch(
        BACKEND_API_URL + `/batch-cache/archive-selected-batches/${company_ifric_id}`, batchNumbers,
        {
          params: {
            user_email: indexedDbData.user_email
          },
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        }
      );
    } catch(error: any) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
    }
  }

  export const unarchiveBatch = async (company_ifric_id: string, batch_number: string) => {
    try {
      return await api.patch(
        BACKEND_API_URL + `/batch-cache/unarchive/${company_ifric_id}/${batch_number}`,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        }
      );
    } catch(error: any) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
    }
  }

  export const unarchiveSelectedBatches = async (company_ifric_id: string, batchNumbers: string[]) => {
    try {
      return await api.patch(
        BACKEND_API_URL + `/batch-cache/unarchive-selected-batches/${company_ifric_id}`, batchNumbers,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        }
      );
    } catch(error: any) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
    }
  }

  export const deleteBatch = async (batch_number: string) => {
    try {
      const indexedDbData = await getAccessGroup();
      return await api.delete(
        BACKEND_API_URL + `/batch/${batch_number}`,
        {
          data: {
            company_ifric_id: indexedDbData.company_ifric_id,
            user_email: indexedDbData.user_email,
            import_mode: "Batch",
            crud_mode: "permanent delete"
          },
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        }
      );
    } catch(error: any) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
    }
  }

  export const deleteSelectedBatches = async (batchNumbers: string[]) => {
    try {
      const indexedDbData = await getAccessGroup();
      return await api.delete(
        BACKEND_API_URL + `/batch/delete-selected-batches`,
        {
          data: {
            batchNumbers,
            company_ifric_id: indexedDbData.company_ifric_id,
            user_email: indexedDbData.user_email,
            import_mode: "Batch",
            crud_mode: "permanent delete"
          },
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        }
      );
    } catch(error: any) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
    }
  }

  // table columns headings:start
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

  export const batchTypeHeader =( t: (key: string) => string): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:batchType")}</p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

  export const productModelHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:model")}</p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

  export const productTypeHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:productType")}</p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

  export const brandHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:brand")}</p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

  export const groupIdHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:groupId")}</p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

  export const productCountHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:productCount")}</p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

  export const productionDateHeader = (
    t: (key: string) => string
  ): React.ReactNode => {
    return (
      <div className="flex gap-1 align-items-center">
        <p>{t("overview:productionDate")}</p>
        <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>
    );
  };

  

   // table columns headings:end
  
   
  export const batchNumberBodyTemplate = (rowData: Batch): React.ReactNode => {
    const {batch_number}= rowData;
    const batchNumber = batch_number === "NULL" || !batch_number ? "--" : batch_number ;
    return (
    <p className="tr-text-grey">{batchNumber}</p>
    )
  };

  export const batchTypeBodyTemplate = (rowData: Batch): React.ReactNode => {
    const {batch_type}= rowData;
    const batchType= batch_type === "NULL" || !batch_type ? "--" : batch_type ;
    return (
    <p className="tr-text-grey">{batchType}</p>
    )
  };

  export const groupIdBodyTemplate = (rowData: Batch): React.ReactNode => {
    const {batch_group_id}= rowData;
    const batchGroupId= batch_group_id === "NULL" || !batch_group_id ? "--" : batch_group_id ;
    return (
    <p className="tr-text-grey">{batchGroupId}</p>
    )
  };



  export const productModelBodyTemplate = (rowData: Batch): React.ReactNode => {
    const {product_model}= rowData;
    const productModel = product_model=== "NULL" || !product_model ? "--" : product_model ;
    return (
      <div className="flex align-items-center gap-2">
      {(rowData.product_image && rowData.product_image !== "NULL") ? (
        <img
          src={rowData.product_image}
          alt="profile-image"
          className="profile-picture"
        />
      ) : (
        <div className="no-product-img">{rowData.product_model[0].toUpperCase()}</div>
      )}
    <p className="tr-text-grey">{productModel}</p>
    </div>
    )
  };

  export const productTypeBodyTemplate = (rowData: Batch): React.ReactNode => {
    const assetType = rowData?.type?.split("/").pop();
    const formattedType= formatString(assetType)
    return (
    <p className="tr-text-grey">{formattedType}</p>
    )
  };

  export const brandBodyTemplate = (rowData: Batch): React.ReactNode => {
    const {brand} = rowData;
    const brandName = brand=== "NULL" || !brand ? "--" : brand ;
    return (
      <div className="flex align-items-center gap-2">
        {(rowData.brand_image && rowData.brand_image !== "NULL" ) ? (
          <img
            src={rowData.brand_image}
            alt="profile-image"
            className="profile-picture"
          />
        ) : (
          rowData?.brand && <div className="no-product-img">{rowData?.brand[0].toUpperCase()} </div> 
        )}
        <p className="tr-text-black">{brandName}</p>
      </div>
    );
  };

  export const productCountBodyTemplate =(rowData)=>{
    const {product_count}= rowData;
    const productCount = product_count=== "NULL" || !product_count ? "--" : product_count ;
    return (
    <p className="tr-text-grey">{productCount}</p>
    )
  }

  export const productionDateBodyTemplate=(rowData)=>{
    const {production_date}= rowData;
    const productionDate = production_date=== "NULL" || !production_date ? "--" : production_date ;
    const fromattedProductionDate = moment(productionDate).format("DD.MM.YYYY");
    return (
    <p className="tr-text-grey">{fromattedProductionDate}</p>
    )
  }


  export const filterBatches = (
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
  
    return sortedassets.filter((asset: Batch) => {
      return Object.keys(finalFilter).every((filterCategory) => {
        const filters = finalFilter[filterCategory];
  
        return Object.keys(filters).some((filterKey) => {
          const isFilterEnabled = filters[filterKey];
          if (isFilterEnabled) {
            if (
              (filterCategory === "type" && asset.type?.split("/").pop() === filterKey) ||
              String(asset[filterCategory]) === String(filterKey) 
            ) {
              return true;
            }
          }
          return false;
        });
      });
    });
    
  };

  export const filterBatchDetailsData = (
    sortedassets: any,
    selectedFilters: { [key: string]: { [key: string]: boolean } },
  ): any => {
    const noFiltersSelected =
      Object.keys(selectedFilters).length === 0 ||
      Object.values(selectedFilters).every((filter) =>
        Object.values(filter).every((value) => value === false)
      );
  
    if (noFiltersSelected) {
      return sortedassets;
    }
  
    const filterFieldMapping: Record<string, string> = {
      brand: "brand",
    };
  
    const finalFilter = Object.fromEntries(
      Object.entries(selectedFilters).filter(([_, value]) =>
        Object.values(value).some((isEnabled) => isEnabled === true)
      )
    );
  
    return sortedassets.filter((asset: any) => {
      return Object.keys(finalFilter).every((filterCategory) => {
        const filters = finalFilter[filterCategory];
        const actualField = filterFieldMapping[filterCategory] || filterCategory;
  
        return Object.keys(filters).some((filterKey) => {
          const isFilterEnabled = filters[filterKey];
          if (!isFilterEnabled) return false;
  
          let assetValue: any;
  
          if (filterCategory === "type") {
            assetValue = asset.type?.split("/").pop(); 
          } else {
            assetValue = asset[actualField];
          }
  
          return String(assetValue) === String(filterKey);
        });
      });
    });
  };

  export const batchCheckboxContainer = (
    t: any,
    batchesSelected: Batch[],
    showSelectedBatch: boolean,
    setBatchesSelected: React.Dispatch<React.SetStateAction<Batch[]>>,
    batchData: Batch[],
    setDeleteAllDialog: React.Dispatch<React.SetStateAction<boolean>>,
    active?: string,
    router?: any
  ): React.ReactNode | null => {
    
    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.checked) {
        setBatchesSelected([...batchData]); // Set to batchData when checked
      } else {
        setBatchesSelected([]); // Set to empty array when unchecked
      }
    };
    console.log("batchesSelected ",batchesSelected);
    if (!showSelectedBatch) {
      return null; // Early return if showSelectedAsset is false
    } else if (batchesSelected.length > 0) {
      return (
        <>
          <div className="flex batches-checkbox-container">
            <div>
              {batchesSelected?.length > 0 ? (
                <div className="flex align-items-center">
                  <Checkbox 
                    className="select-all-checkbox mr-2"
                    checked={batchesSelected.length > 0}
                    onChange={handleCheckboxChange}
                  />
                  <span>{batchesSelected?.length} {t("overview:products_select_text")}</span>
                </div>
              ) : null}
            </div>
            <div>
              { batchesSelected?.length > 0 && (
                <div className="image-hover">
                  <RiDeleteBinLine className="mr-4 delete-checkbox-container" onClick={() => setDeleteAllDialog(true)}/>
                </div>
              )}
            </div>
            <div>
              <p style={{ marginTop: "3px" }}>{t("overview:esc_text")}</p>
            </div>
          </div>
        </>
      );
    } 
    return null; 
  };

  export const batchArchiveCheckboxContainer = (
    t: any,
    batchesSelected: Batch[],
    showSelectedBatch: boolean,
    setBatchesSelected: React.Dispatch<React.SetStateAction<Batch[]>>,
    batchData: Batch[],
    active: string,
    setShowWarningMessage:any,
    setDeleteDialog: React.Dispatch<React.SetStateAction<boolean>>,
    setSelectedDeleteName: React.Dispatch<React.SetStateAction<string>>,
    setDeleteAllDialog: React.Dispatch<React.SetStateAction<boolean>>,
    setUnArchiveDialogVisible: React.Dispatch<React.SetStateAction<boolean>>,
    setUnArchiveAllDialogVisible: React.Dispatch<React.SetStateAction<boolean>>,
    setSelectedArchiveBatchNumber: React.Dispatch<React.SetStateAction<string>>
  ): React.ReactNode | null => {
    
    const handleDeleteClick = () =>{
      if(batchesSelected.length > 1000){
        setShowWarningMessage(true)
      } else {
        setDeleteAllDialog(true);
      }
    }
    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.checked) {
        setBatchesSelected([...batchData]); // Set to batchData when checked
      } else {
        setBatchesSelected([]); // Set to empty array when unchecked
      }
    };

    const handleDeleteAssetById = () => {
      setDeleteDialog(true);
      setSelectedDeleteName(batchesSelected[0].batch_number)
    }

    const handleUnArchiveAssetById = () => {
      setUnArchiveDialogVisible(true);
      setSelectedArchiveBatchNumber(batchesSelected[0].batch_number);
    }

    if (!showSelectedBatch) {
      return null; // Early return if showSelectedAsset is false
    } else if (batchesSelected.length > 0) {
      return (
        <>
          <div className="flex batches-checkbox-container">
            <div>
              {batchesSelected?.length > 0 ? (
                <div className="flex align-items-center">
                  <Checkbox 
                    className="select-all-checkbox mr-2"
                    checked={batchesSelected.length > 0}
                    onChange={handleCheckboxChange}
                  />
                  <span>{batchesSelected?.length} {t("overview:products_select_text")}</span>
                </div>
              ) : null}
            </div>
            <div>
              { batchesSelected?.length > 1 ? (
                <div className="image-hover">
                  <RiDeleteBinLine 
                  className="mr-4 delete-checkbox-container"
                  onClick={handleDeleteClick}
                  />
                  <img src="/menu-model/unarchive-checkbox-icon.svg" alt="unarchive-icon" className="mr-4" onClick={() => setUnArchiveAllDialogVisible(true)} />
                </div>
              )
              :
              (
                <div className="image-hover">
                  <RiDeleteBinLine 
                  className="mr-4 delete-checkbox-container"
                  onClick={() => handleDeleteAssetById()}
                  />
                  <img src="/menu-model/unarchive-checkbox-icon.svg" alt="unarchive-icon" className="mr-4" onClick={() => handleUnArchiveAssetById()} />
                </div>
              )
            }
            </div>
            <div>
              <p style={{ marginTop: "3px" }}>{t("overview:esc_text")}</p>
            </div>
          </div>
        </>
      );
    } 
    return null; 
  };

  export const mapBackendDataToAsset = (backendData: any[]): Batch[] => {
    return backendData.map((item: any) => {
      const newItem: any = {};
  
      Object.keys(item).forEach((key) => {
        if (item[key]?.type === "Property") {
          newItem[key] = item[key].value;
        } else if (item[key]?.type === "Relationship") {
          newItem[key] = item[key].object;
        } else if (key === "type" || key === "id" || key === "asset_cert_valid") {
          newItem[key] = item[key]; // Keep the value unchanged
        } else if (key === "templateId") {
          newItem[key] = item[key].value;
        } else {
          newItem[key] = item[key]; // Keep the original value
        }
      });
  
      return newItem;
    });
  };
  

export  const fetchSpecificBatch = async (batchNumber:string) => {
  try {
    const companyIfricId = await  getCompanyIfricId()
    const response = await api.get(BACKEND_API_URL + "/batch/"+ `${companyIfricId}/`+`${batchNumber}` , {
      headers: {
        "Content-Type": "application/ld+json",
          "Accept": "application/ld+json"
          }
    });
        const responseData = response.data;
        const mappedData = mapBackendDataToAssetByID([responseData]);
      return mappedData.length > 0 ? mappedData[0] : null;
    } catch (error: any) {
      if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
};



export const updateSpecificBatch = async (
  batchNumber:string, 
  updatedData:{}, 
  type:string,
  crudMode = 'update'
) => {
  try {
    const data = await getAccessGroup()
    const payload = {
      company_ifric_id:  data.company_ifric_id,
      user_email: data.user_email,
      import_mode: "Batch",
      crud_mode: crudMode,
      updatedData: updatedData,
      type: type
    };
    const response = await api.patch(
      `${BACKEND_API_URL}/batch/${batchNumber}`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        }
      }
    );
    
    return response.data;
  } catch (error: any) {
      if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
};

export const fetchCompanyBatchesByModel = async (company_ifric_id: string, product_model: string) => {
  try {
    const response = await api.get(
      `${BACKEND_API_URL}/batch-cache/get-company-batches-by-model/${company_ifric_id}/${product_model}`,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      }
    );
    if (response.data) {
      return response.data;
    }
    return null;
  } catch (error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
      return null;
    } else {
      throw error;
    }
  }
}

export const setAutoCertBatch = async (batch_number: string) => {
  try {
    const indexedDbData = await getAccessGroup();
    const response = await api.patch(
      BACKEND_API_URL + '/batch-cache/set-auto-cert-batch', {
        company_id: indexedDbData.company_ifric_id,
        batch_number
      },
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      }
    );
    return response;
  } catch(error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const unSetAutoCertBatch = async (batch_number: string) => {
  try {
    const indexedDbData = await getAccessGroup();
    const response = await api.patch(
      BACKEND_API_URL + '/batch-cache/unset-auto-cert-batch', {
        company_id: indexedDbData.company_ifric_id,
        batch_number
      },
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      }
    );
    return response;
  } catch(error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const certifyBatchSpecificAssets = async (batch_number: string) => {
  try {
    const indexedDbData = await getAccessGroup();
    return await api.post(
      BACKEND_API_URL + '/batch/certify-batch-assets', {
        company_ifric_id: indexedDbData.company_ifric_id,
        user_email: indexedDbData.user_email,
        batch_number
      },
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      }
    );
  } catch(error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

