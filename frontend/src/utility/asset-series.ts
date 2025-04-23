import { getCompanyIfricId } from "./asset";
import api from "./jwt";
import { updatePopupVisible } from "./update-popup";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;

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
        `${BACKEND_API_URL}/model-object/get-all-asset-series-card/${companyIfricId}`,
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
    } catch (error: any) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
        return null;
      } else {
        throw error;
      }
    }
  };