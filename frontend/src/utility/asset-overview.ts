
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
import api from "./jwt";
import { updatePopupVisible } from './update-popup';
import { getAccessGroup } from "@/utility/indexed-db";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

export const fetchAssetById = async (asset: string | undefined) => {
    try {
        return await api.get(BACKEND_API_URL + `/asset/${asset}`, {
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json"
            }
        })
    } catch (error: any) {
        if (error?.response && error?.response?.status === 401) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const fetchAssetByBatchNumber = async (batch_number: string, type: string, company_ifric_id: string) => {
  try {
      return await api.get(`${BACKEND_API_URL}/asset/batch-specific-asset`, {
        params: {
          batch_number,
          type,
          company_ifric_id
        }
      })
  } catch (error: any) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
};

export const fetchModelObjectById = async (asset: string | undefined) => {
    try {
        return await api.get(BACKEND_API_URL + `/model-object/${asset}`, {
            headers: {
              "Content-Type": "application/ld+json",
              Accept: "application/ld+json",
            },
        });
    } catch (error: any) {
        if (error?.response && error?.response?.status === 401) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const postModelObject = async (selectedProduct: Asset) => {
    try {
      const indexedDbData = await getAccessGroup();
        return await api.post(`${BACKEND_API_URL}/model-object`, 
          {
            company_id: indexedDbData.company_ifric_id,
            user_email: indexedDbData.user_email,
            import_mode: "MO",
            crud_mode: "create",
            ...selectedProduct
          }, {
            headers: {
              "Content-Type": "application/json",
            },
        });
    } catch (error: any) {
        if (error?.response && error?.response?.status === 401) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const postAsset = async (base64TemplateID: string, obj: Record<string,any>) => {
  try {
      const indexedDbData = await getAccessGroup();
      return await api.post(
        BACKEND_API_URL + `/asset/create-asset-from-model-object/${base64TemplateID}`,
        {
          user_email: indexedDbData.user_email,
          import_mode: "Single",
          crud_mode: "create",
          assetCertify: false,
          ...obj
        },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        }
      );
  } catch (error: any) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
};

export const cloneAsset = async (asset_ifric_id: string, asset_serial_number: string, ) => {
  
  try {
      const indexedDbData = await getAccessGroup();

      const response = await api.post(
        BACKEND_API_URL + `/asset/clone-asset/${asset_ifric_id}`,
        {
          asset_serial_number,
          company_ifric_id: indexedDbData.company_ifric_id,
          user_email: indexedDbData.user_email,
          import_mode: "Single",
          crud_mode: "create",
        },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        }
      );
      console.log("response here is", response);
      
      return response
  } catch (error: any) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
};



export const deleteAsset = async (companyIfricId: string, assetId: string) => {
  try {
      const indexedDbData = await getAccessGroup();
      return await api.delete(
        BACKEND_API_URL + `/asset/${assetId}`,
        {
          params: {
            company_ifric_id: companyIfricId,
            user_email: indexedDbData.user_email,
            import_mode: "Single",
            crud_mode: "permanent delete",
          },
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        }
      );
  } catch (error: any) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
};

export const archiveAsset = async (asset_ifric_id: string) => {
  try {
    const indexedDbData = await getAccessGroup();
    return await api.patch(
      BACKEND_API_URL + `/pdt-asset-cache/archive/${indexedDbData.company_ifric_id}/${asset_ifric_id}`,{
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

export const unArchiveAsset = async (asset_ifric_id: string) => {
  try {
    return await api.patch(
      BACKEND_API_URL + `/pdt-asset-cache/unarchive/${asset_ifric_id}`,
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

export const archiveSelectedAssets = async (assetIds: string[]) => {
  try {
    const indexedDbData = await getAccessGroup();
    return await api.patch(
      BACKEND_API_URL + `/pdt-asset-cache/archive-selected-assets/${indexedDbData.company_ifric_id}`, assetIds,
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

export const unarchiveSelectedAssets = async (assetIds: string[]) => {
  try {
    return await api.patch(
      BACKEND_API_URL + '/pdt-asset-cache/unarchive-selected-assets', assetIds,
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

export const certifyProductSpecificAssets = async (product_name: string) => {
  try {
    const indexedDbData = await getAccessGroup();
    return await api.post(
      BACKEND_API_URL + '/asset/certify-model-assets', {
        company_ifric_id: indexedDbData.company_ifric_id,
        user_email: indexedDbData.user_email,
        product_name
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

export const setAutoCertModel = async (product_name: string) => {
  try {
    const indexedDbData = await getAccessGroup();
    return await api.patch(
      BACKEND_API_URL + '/model-object/set-auto-cert-model', {
        company_ifric_id: indexedDbData.company_ifric_id,
        product_name,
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

export const unSetAutoCertModel = async (product_name: string) => {
  try {
    const indexedDbData = await getAccessGroup();
    return await api.patch(
      BACKEND_API_URL + '/model-object/unset-auto-cert-model', {
        company_ifric_id: indexedDbData.company_ifric_id,
        product_name,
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