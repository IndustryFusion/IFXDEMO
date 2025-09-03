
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


import api from "./jwt";
import { updatePopupVisible } from './update-popup';
import { getAccessGroup } from "@/utility/indexed-db";

const BACKEND_API_URL =process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

export const getMongoTemplates = async() => {
    try {
        return await api.get(
            `${BACKEND_API_URL}/mongodb-templates`,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );

    } catch(error: any) {
        console.log('err from fetch mongo templates ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const getMongoTemplateByTitle = async(title: string) => {
    try {
        return await api.get(
            `${BACKEND_API_URL}/mongodb-templates/${encodeURIComponent(title)}`,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );

    } catch(error: any) {
        console.log('err from fetch user details by id ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const getMongoTemplateByType = async(templateId: string) => {
    try {
        const response = await api.get(BACKEND_API_URL + `/mongodb-templates/get-template-type/${templateId}`,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );
        const getAccessData = await getAccessGroup();
        const customProperties = await getModelCreationCustomProperties(getAccessData?.company_ifric_id, response.data.$id);
        console.log("customProperties ",customProperties)
        if (customProperties?.data.length) {
            const customPropsObj = JSON.parse(customProperties.data[0].properties);
            Object.entries(customPropsObj).forEach(([key, prop]: [string, any]) => {
                prop.isCustom  = true;                   
                prop.customId  = customProperties.data[0]._id; 
            });
            
            response.data.properties = { ...response.data.properties, ...customPropsObj };
        }
        return response;
    } catch(error: any) {
        console.log('err from fetch user details by id ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const getModelCreationCustomProperties = async(company_ifric_id: string, template_id: string) => {
    try {
        return await api.get(
            `${BACKEND_API_URL}/mongodb-templates/custom-properties/model-creation/${company_ifric_id}/${btoa(template_id)}`,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );

    } catch(error: any) {
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const getAssetCreationCustomProperties = async(company_ifric_id: string, template_id: string, model_name: string) => {
    try {
        return await api.get(
            `${BACKEND_API_URL}/mongodb-templates/custom-properties/asset-creation/${company_ifric_id}/${btoa(template_id)}`,
            {
                params: {
                    model_name: encodeURIComponent(model_name)
                },
                headers: {
                "Content-Type": "application/json",
                },
            }
        );

    } catch(error: any) {
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const createModelCustomProperties = async(data: Record<string,any>) => {
    try {
        return await api.post(
            `${BACKEND_API_URL}/mongodb-templates/custom-properties/model-creation`, data,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );
    } catch(error: any) {
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const createAssetCustomProperties = async(data: Record<string,any>, model_name: string) => {
    try {
        return await api.post(
            `${BACKEND_API_URL}/mongodb-templates/custom-properties/asset-creation/${model_name}`, data,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );
    } catch(error: any) {
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const updateCustomProperties = async(company_ifric_id: string, template_id: string, custom_property_key: string, data: Record<string,any>) => {
    try {
        return await api.patch(
            `${BACKEND_API_URL}/mongodb-templates/custom-properties/${company_ifric_id}/${btoa(template_id)}/${custom_property_key}`, data,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );
    } catch(error: any) {
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const updateAssetCustomProperties = async(company_ifric_id: string, template_id: string, custom_property_key: string, data: Record<string,any>, model_name: string) => {
    try {
        return await api.patch(
            `${BACKEND_API_URL}/mongodb-templates/custom-properties/${company_ifric_id}/${btoa(template_id)}/${model_name}/${custom_property_key}`, data,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );
    } catch(error: any) {
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const deleteCustomProperties = async(company_ifric_id: string, template_id: string, custom_property_key: string) => {
    try {
        return await api.delete(
            `${BACKEND_API_URL}/mongodb-templates/custom-properties/${company_ifric_id}/${btoa(template_id)}/${custom_property_key}`,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );
    } catch(error: any) {
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const deleteAssetCustomProperties = async(company_ifric_id: string, template_id: string, custom_property_key: string, model_name: string) => {
    try {
        return await api.delete(
            `${BACKEND_API_URL}/mongodb-templates/custom-properties/${company_ifric_id}/${btoa(template_id)}/${model_name}/${custom_property_key}`,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );
    } catch(error: any) {
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const getAllTemplatesByLeafType = async(types: string[]) => {
    try {
        return await api.post(`${BACKEND_API_URL}/mongodb-templates/by-leaf-type`, types,
            {
              headers: {
                "Content-Type": "application/json",
              },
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

export const filterMongoTemplate = async(query: string) => {
    try {
        return await api.get(`${BACKEND_API_URL}/mongodb-templates/filter`,
            {
              params: { query },
              headers: {
                "Content-Type": "application/json",
              },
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

export const getH1Templates = async() => {
    try {
        return await api.get(`${BACKEND_API_URL}/mongodb-templates/h1`,
            {
              headers: {
                "Content-Type": "application/json",
              },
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

export const getIndustrialTemplates = async() => {
    try {
        return await api.get(`${BACKEND_API_URL}/mongodb-templates/industrial`,
            {
              headers: {
                "Content-Type": "application/json",
              },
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

export const getChildrenTemplates = async(h1Value: string) => {
    try {
        return await api.get(`${BACKEND_API_URL}/mongodb-templates/hierarchy-level/${h1Value}`,
            {
              headers: {
                "Content-Type": "application/json",
              },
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

