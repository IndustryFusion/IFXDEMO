import { AxiosError } from "axios";
import api from "./jwt";
import { updatePopupVisible } from './update-popup';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

export const getErpSettings = async (companyId: string) => {
  try {
    const response = await api.get(`${BACKEND_API_URL}/erp/${companyId}`);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError && error.response) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      }
      throw error.response.data;
    }
    throw new Error("Server Error");
  }
};

export const createErpSettings = async (erpSettings: any) => {
  try {
    const response = await api.post(`${BACKEND_API_URL}/erp`, erpSettings);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError && error.response) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      }
      throw error.response.data;
    }
    throw new Error("Server Error");
  }
};

export const updateErpSettings = async (
  companyId: string,
  erpSettings: any
) => {
  try {
    const response = await api.patch(
      `${BACKEND_API_URL}/erp/${companyId}`,
      erpSettings
    );
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError && error.response) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      }
      throw error.response.data;
    }
    throw new Error("Server Error");
  }
};

export const getErpFields = async (erpName: string) => {
  try {
    const response = await api.get(`${BACKEND_API_URL}/templates/erp-name/`, {
      params: {
        name: `${erpName}`,
      },
    });
    console.log("response", response);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError && error.response) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      }
      throw error.response.data;
    }
    throw new Error("Failed to fetch ERP fields");
  }
};
