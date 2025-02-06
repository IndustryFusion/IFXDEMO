import api from "./jwt";
import { updatePopupVisible } from './update-popup';

const IFX_PLATFORM_BACKEND_URL = process.env.NEXT_PUBLIC_IFX_PLATFORM_BACKEND_URL;
const IFRIC_PLATFORM_BACKEND_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;
const IFRIC_REGISTRY_BACKEND_URL = process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;

export const generateAssetCertificate = async (assetData: {
  asset_ifric_id: string;
  expiry: string;
  user_email:string,
  company_ifric_id:string
}) => {
  try {
    const response = await api.post(
      `${IFRIC_PLATFORM_BACKEND_URL}/certificate/create-asset-certificate`,
      assetData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error:any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
};

export const fetchAssetCertificates = async (assetIfricId: string, companyIfricId: string) => {
  try {

    const response = await api.get(
      `${IFX_PLATFORM_BACKEND_URL}/certificate/get-asset-certificate`,
      {
        params: {
          asset_ifric_id: assetIfricId,
          company_ifric_id: companyIfricId
        }
      }
    );
    return response.data;
  } catch (error:any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
};

export const fetchCompanyCertificates = async (companyId: string) => {
  try {
    return await api.get(`${IFRIC_REGISTRY_BACKEND_URL}/certificate/get-company-certificate/${companyId}`);
  } catch (error:any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
};

export const generateCompanyCertificate = async (generateCertificateData: Record<string, any>) => {
  try {
    return await api.post(`${IFRIC_PLATFORM_BACKEND_URL}/certificate/create-company-certificate`, generateCertificateData);
  } catch (error:any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
};