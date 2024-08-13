import axios from "axios";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;

export const getErpSettings = async (companyId: string) => {
  try {
    const response = await axios.get(`${BACKEND_API_URL}/erp/${companyId}`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw new Error("Server Error");
  }
};

export const createErpSettings = async (erpSettings: any) => {
  try {
    const response = await axios.post(`${BACKEND_API_URL}/erp`, erpSettings);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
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
    const response = await axios.patch(
      `${BACKEND_API_URL}/erp/${companyId}`,
      erpSettings
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw new Error("Server Error");
  }
};

export const getErpFields = async (erpName: string) => {
  try {
    const response = await axios.get(`${BACKEND_API_URL}/templates/erp-name/`, {
      params: {
        name: `${erpName}`,
      },
    });
    console.log("response", response);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw error.response.data;
    }
    throw new Error("Failed to fetch ERP fields");
  }
};
