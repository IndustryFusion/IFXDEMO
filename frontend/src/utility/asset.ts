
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
import * as XLSX from 'xlsx';
import { fetchAssetsRedux } from "@/redux/asset/assetsSlice";
import { fetchTemplates } from "@/redux/templates/templatesSlice";
import { fetchModelObjects } from "@/redux/model-objects/modelObjectsSlice";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import { RefObject, useEffect } from "react";
import { showToast } from "./toast";
import { Toast } from "primereact/toast";
import Papa from 'papaparse';
import {generateQrCode} from "@/utility/form-util"

interface ModelObjectData {
  [key: string]: any;
}
export const getCompanyIfricId = (): string => {
  if (typeof window !== 'undefined' && localStorage.getItem('company_ifric_id')) {
    return localStorage.getItem('company_ifric_id') as string;
  }
  return "";
};


const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;
    // Function to map the backend data to the Asset structure
  export const mapBackendDataToAsset = (backendData: any[]): Asset[] => {
    return backendData.map((item: any) => {
      const newItem: any = {};
      Object.keys(item).forEach((key) => {
        if (key.includes("/")) {
          const newKey = key.split('/').pop() || '';
            if(item[key].type === "Property") {
              newItem[newKey] = item[key].value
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

export  const fetchAssets = async () => {
  try {
    const response = await axios.get(BACKEND_API_URL + "/asset", {
      headers: {
        "Content-Type": "application/ld+json",
          "Accept": "application/ld+json"
          }
    });
    const responseData = response.data;
    const mappedData = mapBackendDataToAsset(responseData);
    return mappedData;
    } catch (error:any) {
        console.error("Error:", error);  
    }
};

const capitalizeWords = (str: string): string => {
  return str.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
};

export const getEClassData = async (assetId: string): Promise<FilteredEClassData> => {
  try {
    const response = await axios.get<EClassResponse>(`${BACKEND_API_URL}/asset/${assetId}`);
    const data = response.data;
    const filteredData: FilteredEClassData = {};
    for (const key in data) {
      if (key.startsWith("https://industry-fusion.org/eclass#")) {
        const newKey = key.replace("https://industry-fusion.org/eclass#", "");
        filteredData[capitalizeWords(newKey)] = (data[key] as EClassProperty).value;
      }
    }
    return filteredData;
  } catch (error) {
    console.error('Error fetching EClass data:', error);
    throw error;
  }
};

export const getGeneralDataSchema = async (assetId: string): Promise<FilteredGeneralDataSchema> => {
  try {
    const response = await axios.get<EClassResponse>(`${BACKEND_API_URL}/asset/${assetId}`);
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
  } catch (error) {
    console.error('Error fetching General Data Schema:', error);
    throw error;
  }
}
export const getAssetById = async (assetId: string): Promise<Asset | null> => {
  try {
    const response = await axios.get(`${BACKEND_API_URL}/asset/${assetId}`, {
      headers: {
        "Content-Type": "application/ld+json",
        "Accept": "application/ld+json"
      }
    });
    const responseData = response.data;
    const mappedData = mapBackendDataToAsset([responseData]);
    return mappedData.length > 0 ? mappedData[0] : null;
  } catch (error) {
    console.error('Error fetching asset by ID:', error);
    throw error;
  }
};


export const getTemplates = async (): Promise<any[]> => {
  try {
    const response = await axios.get(`${BACKEND_API_URL}/templates`, {
      headers: {
        "Content-Type": "application/json",
         Accept: "application/json",
        },
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
        console.error('Error fetching templates:', error);
        return [];
    }
};

export const findMatchingTemplate = (assetCategory: string, templates: any[]): any | null => {
  const formattedCategory = assetCategory.toLowerCase();
    for (const template of templates) {
      const titleWords = template.title.toLowerCase().replace(' template', '');
      if (formattedCategory === titleWords) {
        console.log("findMatchingTemplate",findMatchingTemplate)
        return template;
      }
    }
    return null;
};

export const getCurrentDateFormatted = (): string => {
  const currentDate = new Date();
  const day = String(currentDate.getDate()).padStart(2, '0');
  const month = String(currentDate.getMonth() + 1).padStart(2, '0'); // Months are zero-based
  const year = currentDate.getFullYear();
  const hours = String(currentDate.getHours()).padStart(2, '0');
  const minutes = String(currentDate.getMinutes()).padStart(2, '0');
  const seconds = String(currentDate.getSeconds()).padStart(2, '0');
  return `${day}.${month}.${year} ${hours}:${minutes}:${seconds}`;
};

const useAssetsUpdater = () => {
  const dispatch = useDispatch<AppDispatch>();
  const assets = useSelector((state: RootState) => state.assetsSlice.assets);
  const templates = useSelector((state: RootState) => state.templates.templates);
  const modelObjects = useSelector((state: RootState) => state.modelObjects.modelObjects);

  useEffect(() => {
    dispatch(fetchAssetsRedux());
    dispatch(fetchTemplates());
    dispatch(fetchModelObjects());
  }, [dispatch]);

  const updateAssets = async (
    setProgress: (progress: number) => void,
    setAssetsStatus: (status: { name: string; status: string }[]) => void,
    formData: Record<string, any>,
    modelObjecType: string
  ) => {
    if (assets.length > 0 && templates.length > 0 && modelObjects.length > 0) {
      //  matching model object based on the formData
      const matchingModelObject = modelObjects.find(
        (modelObject: any) =>
          modelObject.product_name === formData.product_name ||
          modelObject.properties?.product_name === formData.product_name
      );

      if (!matchingModelObject) {
        return [];
      }
      // Filter assets based on the matching model object's product name
      const filteredAssets = assets.filter(
        (asset) => 
          asset.product_name === matchingModelObject.product_name
      );
      let updatedCount = 0;
      const newAssetsStatus: { name: string; status: string }[] = [];

      for (const asset of filteredAssets) {
        const updatedFields = { ...matchingModelObject.properties, ...formData ,asset_serial_number: asset.asset_serial_number};
        const dataToSubmit = {
          type: modelObjecType,
          templateId: modelObjecType,
          properties: updatedFields,
          assetId: asset.id,
          company_ifric_id:getCompanyIfricId()
        };
        try {
          const url = `${BACKEND_API_URL}/asset/delete-recreate`;
          const res = await axios.post(url, dataToSubmit, {
            headers: {
              'Content-Type': 'application/json',
            },
          });
          updatedCount++;
          newAssetsStatus.push({ name: asset.product_name, status: 'success' });
        } catch (error) {
          console.error(`Error updating asset ${asset.id}:`, error);
          newAssetsStatus.push({ name: asset.product_name, status: 'error' });
        }

        setProgress(Math.round((updatedCount / filteredAssets.length) * 100));
      }
      setAssetsStatus(newAssetsStatus);
      return newAssetsStatus;
    } else {
      return [];
    }
  };
  return { updateAssets };
};
export default useAssetsUpdater;

export const importExcelFile = (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const data = event.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json(worksheet);
      resolve(json);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};

export const importCsvFile = (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const csv = event.target?.result as string;
      Papa.parse(csv, {
        header: true,
        complete: (results) => resolve(results.data),
        error: (error: any) => reject(error),
      });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
};

export const prefixJsonKeys = (json: any[]): any[] => {
  return json.map((item) => {
    const prefixedItem: any = {};
    for (const key in item) {
      if (item.hasOwnProperty(key)) {
        prefixedItem[`${key}`] = item[key];
      }
    }
    return prefixedItem;
  });
};

export const postJsonData = async (data: any, toast: RefObject<Toast>) => {
  try {
    console.log("data posjjson",data)
    const base64EncodedType = btoa(data.type);
    const response = await axios.post(
      `${BACKEND_API_URL}/asset/${base64EncodedType}`,
      data,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      }
    );
    if (response.status === 201 && response.data.success ===true ) {
      await  generateQrCode(response.data.id, BACKEND_API_URL,toast)
      showToast(toast, 'success', 'Success', 'Data posted successfully');
    } else {
      showToast(toast, 'error', 'Error', 'Failed to post data');
    }
  } catch (error) {
    showToast(toast, 'error', 'Error', 'Error posting data');
    console.error(error);
  }
};

export const createModelObject = async (
  data: ModelObjectData,
  toast: RefObject<Toast>
): Promise<void> => {
  try {
    const formattedData = {
      type: data.type,
      company_id:getCompanyIfricId(),
      product_name: data.properties.product_name,
      properties: data.properties
    };
    console.log("formattedData",formattedData)
    const response = await axios.post(
      `${BACKEND_API_URL}/model-object/`,
      formattedData,
      {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        withCredentials: true,
      }
    );
    if (response.status === 201) {
      showToast(toast, 'success', 'Success', 'Model object created successfully');
      return response.data;
    } else {
      showToast(toast, 'error', 'Error', 'Failed to create model object');
      throw new Error('Failed to create model object');
    }
  } catch (error) {
    showToast(toast, 'error', 'Error', 'Error creating model object');
    console.error('Error creating model object:', error);
    throw error;
  }
};
