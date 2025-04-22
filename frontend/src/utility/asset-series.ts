import { updatePopupVisible } from "./update-popup";
import { getCompanyIfricId } from "./asset";
import api from "./jwt";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

export const fetchAllAssetSeries = async () => {
  console.log("is coming here");
  
  try {
    const companyIfricId = await getCompanyIfricId();
    const response = await api.get(
      `${BACKEND_API_URL}/pdt-model/${companyIfricId}`,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      }
    );
    console.log("response here is ", response);
    
    if (response.data) {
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