import { getCompanyIfricId } from "./asset";
import api from "./jwt";
import { updatePopupVisible } from "./update-popup";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

  export const capitalizeAfterSpace = (text?: string): string => {
    if (!text) return ''; // Return an empty string if text is undefined or falsy
  
    return text
      .split(' ')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  export const fetchAllAssetSeries = async () => {
    try {
      const companyIfricId = await getCompanyIfricId();
      const response = await api.get(
        `${BACKEND_API_URL}/pdt-model/get-all-asset-series-card/${companyIfricId}`,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        }
      );
      if (response.data) {
        console.log("all models data response here",response.data );
        
        const assetSeriesData = response.data.reverse();
        return assetSeriesData;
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
  };

  export interface CloneModelObjectParams {clone_product_name: string; new_product_name: string;company_ifric_id: string;user_email: string;}

  export async function cloneModelObject({clone_product_name,new_product_name, company_ifric_id,user_email}: CloneModelObjectParams): Promise<any> {
  try {
    const queryParams = new URLSearchParams({
    clone_product_name,
    new_product_name,
    company_ifric_id,
    user_email,
  }).toString();
    const response = await api.post( `${BACKEND_API_URL}/pdt-model/clone-model-object?${queryParams}` );
    return response.data; 
  } catch (error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
      return null;
    } else {
      throw error;
    }
  }
  };

  export const filterProductModels = (
  sortedassets: any,
  selectedFilters: { [key: string]: { [key: string]: boolean } },
  activeTab:string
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

  return sortedassets.filter((asset: any) => {
    return Object.keys(finalFilter).every((filterCategory) => {
      const filters = finalFilter[filterCategory];

      return Object.keys(filters).some((filterKey) => {
        const isFilterEnabled = filters[filterKey];
        if (isFilterEnabled) {
          if (
            (filterCategory === "type" && asset?.modelObject?.type?.split("/").pop() === filterKey) ||
            String(asset?.modelObject?.[filterCategory]) === String(filterKey) || (asset?.modelObject?.properties && String(asset?.modelObject?.properties[filterCategory]) === String(filterKey))
          ) {
            return true;
          }
        }
        return false;
      });
    });
  });
  
};

export const filterDraftProducts = (
  sortedassets: any,
  selectedFilters: { [key: string]: { [key: string]: boolean } },
  activeTab:string
): any => {
  const noFiltersSelected =
    Object.keys(selectedFilters).length === 0 ||
    Object.values(selectedFilters).every((filter) =>
      Object.values(filter).every((value) => value === false)
    );

  if (noFiltersSelected) {
    return sortedassets;
  }
  //console.log("sortedassets here for drrat", sortedassets);
  const finalFilter = Object.fromEntries(
    Object.entries(selectedFilters).filter(([_, value]) =>
      Object.values(value).some((isEnabled) => isEnabled === true)
    )
  );

  return sortedassets.filter((asset: any) => {
    return Object.keys(finalFilter).every((filterCategory) => {
      const filters = finalFilter[filterCategory];

      return Object.keys(filters).some((filterKey) => {
        const isFilterEnabled = filters[filterKey];
        if (isFilterEnabled) {
          if (
            (filterCategory === "type" && asset?.type?.split("/").pop() === filterKey) ||
            String(asset?.properties[filterCategory]) === String(filterKey) || (asset?.properties && String(asset?.properties[filterCategory]) === String(filterKey))
          ) {
            return true;
          }
        }
        return false;
      });
    });
  });
  
};

export const filterArchiveProducts = (
  sortedassets: any,
  selectedFilters: { [key: string]: { [key: string]: boolean } },
  activeTab:string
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

  return sortedassets.filter((asset: any) => {
    return Object.keys(finalFilter).every((filterCategory) => {
      const filters = finalFilter[filterCategory];

      return Object.keys(filters).some((filterKey) => {
        const isFilterEnabled = filters[filterKey];
        if (isFilterEnabled) {
          if (
            (filterCategory === "type" && asset?.modelObject?.type?.split("/").pop() === filterKey) ||
            String(asset?.modelObject?.[filterCategory]) === String(filterKey) || (asset?.modelObject?.properties && String(asset?.modelObject?.properties[filterCategory]) === String(filterKey))
          ) {
            return true;
          }
        }
        return false;
      });
    });
  });
  
};



  export const fetchModelByProductName = async (product_name: string) => {
  try {
    const companyIfricId = await getCompanyIfricId();
    const response = await api.get(
      `${BACKEND_API_URL}/pdt-model/find-by-product-name/${companyIfricId}/${product_name}`,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      }
    );
    if (response.data) {
      return response.data[0];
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
  };

export const fetchLogByModel = async (product_name: string, count: number) => {
  console.log("product name, count here",product_name, count );
  
  try {
    const companyIfricId = await getCompanyIfricId();
    const response = await api.get(
      `${BACKEND_API_URL}/log/model-logs/${companyIfricId}/${product_name}/${count}`,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      }
    );
    console.log("response from log endpoint", response);
    
    return response.data;
  } catch (error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
      return null;
    } else {
      throw error;
    }
  }
};

export const fetchModelArchiveData = async() =>{
  try{
    const companyIfricId = await getCompanyIfricId();
    const response = await api.get(
      `${BACKEND_API_URL}/pdt-model/get-archived-company-models/${companyIfricId}`,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      }
    );
    if (response.data) {
      const assetSeriesData = response.data.reverse();
      return assetSeriesData;
    }
    
    return null;
  }catch (error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
      return null;
    } else {
      throw error;
    }
  }
}

export async function getModelObjectTypes(company_ifric_id: string) {
  try {
    const response = await api.get( `${BACKEND_API_URL}/pdt-model/get-unique-types/${company_ifric_id}` );
    return response.data; 
  } catch (error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
      return null;
    } else {
      throw error;
    }
  }
}
