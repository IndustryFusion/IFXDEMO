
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
    const companyIfricId= await getCompanyIfricId()
    const response = await axios.get(BACKEND_API_URL + `/asset/get-filter-data/${companyIfricId}`, {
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

export const deleteAsset = async (assetId: string, companyIfricId: string): Promise<void> => {
  try {
    await axios.delete(`${BACKEND_API_URL}/asset/${assetId}`, {
      data: { companyIfricId },
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      withCredentials: true,
    });
  } catch (error) {
    console.error('Error deleting asset:', error);
    throw error;
  }
};
export  const fetchCompanySpecificAssets = async () => {

  try {
    const companyIfricId= await getCompanyIfricId()
    const response = await axios.get(BACKEND_API_URL + `/asset/company-specific-asset/${companyIfricId}`, {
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
