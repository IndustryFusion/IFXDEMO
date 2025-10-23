
// 
// Copyright (c) 2024 IB Systems GmbH 
// 
// Licensed under the Apache License, Version 2.0 (the "License"); 
// you may not use this file except in compliance with the License. 
// You may obtain a copy of the License at 
// 
//   http://www.apache.org/licenses/LICENSE-2.0 
// 
// Unless required by applicable law or agreed to in writing, software 
// distributed under the License is distributed on an "AS IS" BASIS, 
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. 
// See the License for the specific language governing permissions and 
// limitations under the License. 
// 

import { Asset } from "@/interfaces/assetTypes";
import axios from "axios";
import {EClassProperty,EClassResponse,FilteredEClassData} from "../interfaces/e-class"
import { FilteredGeneralDataSchema } from "@/interfaces/schema-general";
import { getAccessGroup } from "./indexed-db";
import api from "./jwt";
import { updatePopupVisible } from './update-popup';
import { showToast } from "./toast";
import { Toast } from "primereact/toast";
import { RefObject } from "react";
import { EventSourcePolyfill } from 'event-source-polyfill';
interface ModelObjectData {
  [key: string]: any;
}

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL || "";

export const getCompanyIfricId = async () =>{
  try {
    const accessGroup:any = await getAccessGroup();  /// for testing giving any type , later will change
    return accessGroup?.company_ifric_id || "";
  } catch (error) {
    console.error("Error fetching company IFRIC ID:", error);
    return "";
  }
};

  // Function to map the backend data to the Asset structure
export const mapBackendDataToAsset = (backendData: any[]): Asset[] => {
  return backendData.map((item: any) => {
    const newItem: any = {};
    Object.keys(item).forEach((key) => {
      if (key.includes("/")) {
        const newKey = key.split('/').pop() || '';
        if(item[key].type === "Property") {
          const segmentKey = Object.keys(item[key]).find(key => key.includes("segment"));
          if(item[key][segmentKey].value === "realtime") {
            const fieldsToExtract = ["accuracy", "bindingPoint", "dataType", "functionTopic", "unit", "customConfig"];
            const extracted: Record<string, any> = {};
            for (const [fullKey, valueObj] of Object.entries(item[key])) {
              const match = fieldsToExtract.find(field => fullKey.endsWith(field));
              if (match) {
                extracted[match] = valueObj?.value;
              }
            }
            if(Array.isArray(extracted.bindingPoint)) {
              for(let i = 0; i < extracted.bindingPoint.length; i++) {
                const newObj: Record<string,any> = {};
                Object.keys(extracted.bindingPoint[i]).forEach((key) => {
                  const newKey: string = key.split('/').pop() || '';
                  newObj[newKey] = extracted.bindingPoint[i][key];
                })
                extracted.bindingPoint[i] = newObj;
              }
            } else if(typeof extracted.bindingPoint === "object") {
              const newObj: Record<string,any> = {};
              Object.keys(extracted.bindingPoint).forEach((key) => {
                const newKey: string = key.split('/').pop() || '';
                newObj[newKey] = extracted.bindingPoint[key];
              })
              extracted.bindingPoint = newObj;
            }
            if(!extracted.dataType) {
              extracted.dataType = 'literal';
            }
            newItem[newKey] = extracted;
          } else {
            newItem[newKey] = item[key].value
          }
        }
        else if (item[key].type === "Relationship") {
          newItem[newKey] = item[key].object
        }
      }
      else {
        if (key == "type" || key == "id" ) {
          newItem[key] = item[key]
        } else if(key=="templateId" ){
          newItem[key] = item[key].value;
        }
      }
    });
    return newItem;
  });
};

export const fetchAssets = async () => {
  try {
    const companyIfricId= await getCompanyIfricId()
    const response = await api.get(BACKEND_API_URL + `/asset/get-filter-data/${companyIfricId}`, {
      headers: {
        "Content-Type": "application/ld+json",
          "Accept": "application/ld+json"
          }
    });
    const responseData = response.data;
    const mappedData = mapBackendDataToAsset(responseData);
    return mappedData;
    } catch (error:any) {
      if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
    }
};

export const deleteAsset = async (assetId: string, companyIfricId: string) => {
  try {
    return await api.delete(`${BACKEND_API_URL}/asset/${assetId}`, {
      data: { companyIfricId },
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      withCredentials: true,
    });
  } catch (error: any) {
    if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
};

export  const fetchCompanySpecificAssets = async () => {
  try {
    const companyIfricId= await getCompanyIfricId()
    const response = await api.get(BACKEND_API_URL + `/asset/company-specific-asset/${companyIfricId}`, {
      headers: {
        "Content-Type": "application/ld+json",
          "Accept": "application/ld+json"
          }
    });
    const responseData = response.data;
    const mappedData = mapBackendDataToAsset(responseData);
    return mappedData;
    } catch (error:any) {
      if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
    }
};

const capitalizeWords = (str: string): string => {
  return str.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
};

export const getEClassData = async (assetId: string): Promise<FilteredEClassData> => {
  try {
    const response = await api.get<EClassResponse>(`${BACKEND_API_URL}/asset/${assetId}`);
    const data = response.data;
    const filteredData: FilteredEClassData = {};
    for (const key in data) {
      if (key.startsWith("https://industry-fusion.org/eclass#")) {
        const newKey = key.replace("https://industry-fusion.org/eclass#", "");
        filteredData[capitalizeWords(newKey)] = (data[key] as EClassProperty).value;
      }
    }
    return filteredData;
  } catch (error: any) {
    if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
      updatePopupVisible(true);
      return {};
    } else {
      throw error;
    }
  }
};

export const getGeneralDataSchema = async (assetId: string): Promise<FilteredGeneralDataSchema> => {
  try {
    const response = await api.get<EClassResponse>(`${BACKEND_API_URL}/asset/${assetId}`);
    const data = response.data;

    const filteredData: FilteredGeneralDataSchema = {};

    for (const key in data) {
      if (key.startsWith("https://industry-fusion.org/base/v0.1/") && !key.startsWith("https://industry-fusion.org/eclass#")) {
        const value = (data[key] as EClassProperty).value;
        if (typeof value === 'string') {
          const newKey = key.replace("https://industry-fusion.org/base/v0.1/", "");
          filteredData[capitalizeWords(newKey)] = value;
        }
      }
    }
    return filteredData;
  } catch (error: any) {
    if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
      updatePopupVisible(true);
      return {};
    } else {
      throw error;
    }
  }
}

export const getAssetById = async (assetId: string): Promise<Asset | null> => {
  try {
    const response = await api.get(`${BACKEND_API_URL}/asset/${assetId}`, {
      headers: {
        "Content-Type": "application/ld+json",
        "Accept": "application/ld+json"
      }
    });
    const responseData = response.data;
    const mappedData = mapBackendDataToAsset([responseData]);
    return mappedData.length > 0 ? mappedData[0] : null;
  } catch (error: any) {
    if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
      updatePopupVisible(true);
      return null;
    } else {
      throw error;
    }
  }
};

export const fetchAssetById = async (asset: string | undefined) => {
  try {
      return await api.get(BACKEND_API_URL + `/asset/${asset}`, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          }
      })
  } catch (error: any) {
      console.log('err from fetch asset ',error);
      if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
};

export const createAssetPdt = async (companyIfricId: string, assetIds: string[]) => {
  try {
    return await api.post(
      `${BACKEND_API_URL}/asset/create-asset-pdt/${companyIfricId}`,
      assetIds, 
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/ld+json'
        },
      }
    );
  } catch (error: any) {
    console.log('err from get company model object ',error);
    if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const gettemplatesByName = async (asset_category: string | undefined) => {
  try {
    return await api.get(BACKEND_API_URL + `/templates/template-name/`, {
      params: {
        name: asset_category
      },
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      }
    })
  } catch (error: any) {
    console.log('err from get company model object ',error);
    if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const postModelObject = async (selectedProduct: Asset) => {
  try {
      return await api.post(`${BACKEND_API_URL}/model-object`, selectedProduct, {
          headers: {
            "Content-Type": "application/json",
          },
      });
  } catch (error: any) {
      console.log('err from post model object ',error);
      if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
};

export const postAsset = async (template_mongo_id: string, submissionData: Record<string,any>) => {
  try {
      return await api.post(`${BACKEND_API_URL}/asset/new-pdt-creation/${template_mongo_id}`, submissionData, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      });
  } catch (error: any) {
      console.log('err from post model object ',error);
      if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
};

export const fetchQrCodeById = async (assetId: string) => {
  try {
    return await api.get(`${BACKEND_API_URL}/file/${assetId}`, {
      responseType: 'blob'
    });
  } catch (error: any) {
      console.log('err from fetch qr code by id ',error);
      if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
}

export const updateQrCodeById = async (assetId: string, formData: Record<string,any>) => {
  try {
    return await api.put(
      `${BACKEND_API_URL}/file/update-qr-code/${assetId}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 30000,
        responseType: 'json'
      }
    );
  } catch (error: any) {
      console.log('err from update qr code by id ',error);
      if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
}

export const createQrCode = async (formData: Record<string,any>) => {
  try {
    return await api.post(
      `${BACKEND_API_URL}/file`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 30000,
        responseType: 'json'
      }
    );
  } catch (error: any) {
      console.log('err from creating qr code ',error);
      if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
}

export const updateAssetById = async (assetId: string, submissionData: {updatedData: Record<string, any>, company_ifric_id: string}) => {
  try {
    return await api.patch(
      BACKEND_API_URL + `/asset/${assetId}`,
      submissionData,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      }
    )
  } catch (error: any) {
    console.log('err from update asset bt id ',error);
    if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const generatePdt = async (assetId: string, submissionData: {updatedData: Record<string, any>, company_ifric_id: string}) => {
  try {
    return await api.patch(
      BACKEND_API_URL + `/asset/generate-pdt/${assetId}`,
      submissionData,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      }
    )
  } catch (error: any) {
    console.log('err from update asset bt id ',error);
    if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const deleteModelObject = async (product_name: string) => {
  try {
    const indexedDbData = await getAccessGroup();
    return await api.delete(BACKEND_API_URL + `/pdt-model/${product_name}`, {
      params: {
        company_ifric_id: indexedDbData.company_ifric_id,
        user_email: indexedDbData.user_email,
        import_mode: "MO",
        crud_mode: "permanent delete"
      },
      headers: {
        "Content-Type": "application/ld+json",
        Accept: "application/ld+json",
      },
    });
  } catch (error: any) {
    if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const archiveModelObject = async (product_name:string) => {
  try {
    const indexedDbData = await getAccessGroup();
    return await api.patch(BACKEND_API_URL + `/pdt-model/archive/${indexedDbData.company_ifric_id}/${product_name}`,{
      user_email: indexedDbData.user_email
    },
    {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
  } catch (error: any) {
    if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const importAssets = async (onProgress: (data: any) => void) => {
  const indexedDbData = await getAccessGroup();
  return new Promise<void>((resolve, reject) => {
    const eventSource = new EventSourcePolyfill(`${BACKEND_API_URL}/pdt-model/import-model/${indexedDbData?.company_ifric_id}`, {
      headers: {
        Authorization: `Bearer ${indexedDbData?.ifricdi}`,
        Accept: "text/event-stream"
      },
    });

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log("Progress event:", data);
        if (typeof onProgress === "function") {
          onProgress(data);
        }
        if (data.message === 'Import completed') {
          eventSource.close();
          resolve();
        }
      } catch (err) {
        console.error("Invalid SSE data:", event.data, err);
      }
    };

    eventSource.onerror = (err: any) => {
      console.error("SSE error:", err);
      eventSource.close();
      reject(err);
    };
  });
};

export const importModelCount = async () => {
  const indexedDbData = await getAccessGroup();
  const response = await api.get(`${BACKEND_API_URL}/pdt-model/import-model-count/${indexedDbData?.company_ifric_id}`);
  return response.data;
};


export const createModelObject = async (
  data: ModelObjectData,
): Promise<any> => {
  try {
    const response = await api.post(`${BACKEND_API_URL}/pdt-model/`,data,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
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

export const updateModelObject = async (
  product_name: string,
  data: ModelObjectData,
): Promise<any> => {
  try {
    const response = await api.patch(`${BACKEND_API_URL}/pdt-model/update-by-product-name/${product_name}`,data,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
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

export const updateProductByModel = async (
  data: ModelObjectData,
): Promise<any> => {
  try {
    const response = await api.patch(`${BACKEND_API_URL}/asset/update-product-from-model`,data,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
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

export const generatePdtProductByModel = async (data: ModelObjectData) => {
  try {
    const response = await api.patch(`${BACKEND_API_URL}/asset/generate-pdt-from-model`,data,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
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
}

export const getCompanyModelObject = async (companyIfricId: string) => {
  try {
    return await api.get(
      BACKEND_API_URL +
        "/pdt-model/company-model-object/" +
        `${companyIfricId}`,
      {
        headers: {
          "Content-Type": "application/ld+json",
          Accept: "application/ld+json",
        },
      }
    );
  } catch (error: any) {

    if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export  const fetchAssetsWithOutFilter = async () => {
  try {
    const companyIfricId = await  getCompanyIfricId()
    const response = await api.get(BACKEND_API_URL + "/asset/company-specific/"+ `${companyIfricId}` , {
      headers: {
        "Content-Type": "application/ld+json",
          "Accept": "application/ld+json"
          }
    });
    return response.data; 
    } catch (error: any) {
      if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
    }
};

//Now With this function we get exactly old formate data (like key:value , where the value is string)
export function normalizeAssetData(assets: any[]): any[] {
  return assets.map((asset) => {
    Object.keys(asset).forEach((key) => {
      const fieldValue = asset[key];
      if (typeof fieldValue === "object" && fieldValue !== null) {
        if (!Array.isArray(fieldValue)) {
          for (const nestedKey in fieldValue) {
            const nestedValue = fieldValue[nestedKey];
            if (
              nestedValue?.["https://industry-fusion.org/base/v0.1/default"] ===
              true
            ) {
              asset[key] = nestedValue.value;
              break;
            }
          }
        }
      }
    });

    return asset;
  });
}

export const getUnarchivedAssets = async () => {
  try {
    const companyIfricId = await  getCompanyIfricId()
    const response = await api.get(BACKEND_API_URL + "/pdt-asset-cache/get-unarchived-company-assets/"+ companyIfricId , {
      headers: {
        "Content-Type": "application/ld+json",
          "Accept": "application/ld+json"
          }
    });
    const responseData = response.data; 
    console.log("responseData here in asset is", responseData);
    return responseData;
    // const mappedData = mapBackendDataToAsset(responseData);
    // return mappedData;
  } catch(error: any) {
    if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const fetchQrCodeByLevel =async (level: string,company_ifric_id:string) => {
  
  try {
     const res =  await api.get(`${BACKEND_API_URL}/customqr/${company_ifric_id}/${level}`, {
      headers: {
          'Content-Type': 'application/json'
        },
        timeout: 30000,
        responseType: 'json'
    });
    return res;
  } catch (error: any) {
    if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
    updatePopupVisible(true);
     } else {
      throw error;
    }
   }
}

export const unarchiveModelObject = async (product_name:string) => {
  try {
    const indexedDbData = await getAccessGroup();
    return await api.patch(BACKEND_API_URL + '/pdt-model/unarchive', {
      product_name,
      company_ifric_id: indexedDbData.company_ifric_id,
      user_email: indexedDbData.user_email
    },{
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
  } catch (error: any) {
    if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const fetchArchiveData = async ()=>{
  try {
    const companyIfricId = await getCompanyIfricId(); 
    if (!companyIfricId) {
      throw new Error('Company IFRIC ID is missing');
    }
    const response = await api.get(BACKEND_API_URL + "/pdt-asset-cache/get-archived-company-assets/" + companyIfricId, {
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      }
    });
    
    return response.data; 
    } catch (error: any) {
      if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
    }
}
export const modelObjectDataForTranslation = (data: any, schema: any) => {
  const transformed = { ...data };
  Object.keys(data).forEach(key => {
    const property = schema?.properties?.[key];
    // const isEclassField = key.startsWith('eclass:');
    if (property?.translation && typeof data[key] === 'string') {
      transformed[key] = {
        english: {
          value: data[key],
          default: true
        }
      };
    }
  });
  
  return transformed;
};

export const mapFilteredAsset = (backendData: any[]): Asset[] => {
  return backendData.map((item: any) => {
    const newItem: any = {};
    Object.keys(item).forEach((key) => {
      if (!key.includes("context")) {
        if(key == 'id' || key === 'type') {
          newItem[key] = item[key]
        } else if(typeof item[key] === "object" && "value" in item[key]){
          newItem[key] = item[key].value;
        } else {
          newItem[key] = item[key];
        }
      }  
    });
    return newItem;
  });
}

export const fetchAssetsByProduct = async (productName: string) => {
  try {
    const companyIfricId = await  getCompanyIfricId()
    const response = await api.get(BACKEND_API_URL + "/asset/get-asset-by-product" ,
       {
        params: { product_name: productName, company_ifric_id: companyIfricId },
        headers: {
          "Content-Type": "application/ld+json",
          "Accept": "application/ld+json"
        }
    });
    const responseData = response.data;
    console.log("responseData here is", responseData);
    
    const mappedData = mapFilteredAsset(responseData.modelAsset);
    return {
      modelAsset: mappedData,
      companyTwinCount: response.data.companyTwinCount
    }
  } catch (error:any) {
    if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
      updatePopupVisible(true);
    } else {
      throw error;
    } 
  }
};

export const updateModelDraftByName = async (draftName:string, updateData:{}) => {
  try {
    const encodedDraftName = encodeURIComponent(draftName);
    

    const userData = await getAccessGroup();
    const userEmail = userData?.user_email;
    

    const updatedDataWithEmail = {
      ...updateData,
      user_email: userEmail
    };

    const response = await axios.patch(
      `${BACKEND_API_URL}/model-pdt-draft/update-draft-by-name/${encodedDraftName}`,
      updatedDataWithEmail
    );

    if (response?.status === 200) {
      return {
        success: true,
        status:200
      };
    }
    
  } catch (error: any) {
    if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
};

export const updateProductDraftByName = async (draftName:string, updateData:{}) => {
  try {
    const encodedDraftName = encodeURIComponent(draftName);
    const response = await axios.patch(
      `${BACKEND_API_URL}/product-pdt-draft/update-draft-by-name/${encodedDraftName}`,
      updateData
    );

    if (response?.status === 200) {
      return {
        success: true,
      };
    }
    
  } catch (error:any) {

    return {
      success: false,
      error: error.response?.data?.message || "Failed to update asset draft"
    };
  }
};

export const postXanaData = async (dataToUpload: Record<string,any>) => {
  try {
    const formData = new FormData();

    // Append all files
    dataToUpload.files.forEach((file: File) => {
      formData.append("files", file);
    });

    // Append other fields
    formData.append("keys", dataToUpload.keys);
    formData.append("productType", dataToUpload.productType);

    const response = await axios.post(`${BACKEND_API_URL}/file/xana`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    });
    return response.data;
  } catch(error: any) {
    if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}