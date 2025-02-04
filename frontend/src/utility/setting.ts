import api from "./jwt";
import { updatePopupVisible } from './update-popup';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;
const REGISTRY_API_URL = process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;

export const createUser = async (value: Record<string,any>) => {
    try {
        return await api.post(`${REGISTRY_API_URL}/auth/create-user`,
            value,
            {
              headers: {
                "Content-Type": "application/json",
            },
        })
    } catch (error: any) {
        console.log('err from create user ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const fetchCompanyProduct = async (dataCompanyIfricId: string) => {
    try {
        return await api.get(`${REGISTRY_API_URL}/auth/get-company-products/${dataCompanyIfricId}`,{
            headers: {
              "Content-Type": "application/json",
            },
        });
    
    } catch (error: any) {
        console.log('err from fetch company product ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const fetchCompanyAccessGroup = async (dataCompanyIfricId: string) => {
    try {
        return await api.get(`${REGISTRY_API_URL}/auth/get-company-access-group/${dataCompanyIfricId}`,{
            headers: {
              "Content-Type": "application/json",
            },
        });

    } catch (error: any) {
        console.log('err from fetch company access group ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const getProductName = async (productId: string) => {
    try {
        return await api.get(`${REGISTRY_API_URL}/auth/get-product-name/${productId}`,{
            headers: {
              "Content-Type": "application/json",
            },
        })

    } catch (error: any) {
        console.log('err from fetch product name ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const updateCompanyUser = async (dataToSend: Record<string, any>) => {
    try {
        return await api.patch(
            `${REGISTRY_API_URL}/auth/update-company-user`,
            dataToSend,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );

    } catch (error: any) {
        console.log('err from updating company user ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const getUserDetails = async (dataToSend: Record<string, string>) => {
    try {
        return await api.get(`${REGISTRY_API_URL}/auth/get-user-details`, {
            headers: {
              "Content-Type": "application/json",
            },
            params: dataToSend,
        });

    } catch (error: any) {
        console.log('err from updating company user ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const getUserProductAccessGroup = async (userId: string) => {
    try {
        return await api.get(
            `${REGISTRY_API_URL}/auth/get-user-product-access/${userId}`,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );

    } catch (error: any) {
        console.log('err from fetch product access group ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const getAccessGroupById = async (accessGroupId: string) => {
    try {
        return await api.get(
            `${REGISTRY_API_URL}/auth/get-access-group/${accessGroupId}`,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        )

    } catch (error: any) {
        console.log('err from fetch access group by id ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const updateUserAccessGroup = async (userId: string, tableData: Record<string, any>[]) => {
    try {
        return await api.patch(
            `${REGISTRY_API_URL}/auth/update-user-access-group/${userId}`,
            tableData,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );

    } catch (error: any) {
        console.log('err from update user access group ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const getCompanyUser = async (companyIfricId: string) => {
    try {
        return await api.get(
            `${REGISTRY_API_URL}/auth/get-company-users/${companyIfricId}`,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );

    } catch (error: any) {
        console.log('err from get company user ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const updateAccessGroup = async (accessGroupId: string, value: Record<string, string>) => {
    try {
        return await api.patch(`${REGISTRY_API_URL}/auth/update-access-group/${accessGroupId}`,
            value,
            {
              headers: {
                "Content-Type": "application/json",
              },
        })

    } catch (error: any) {
        console.log('err from update access group ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const createAccessGroup = async (companyIfricId: string, value: Record<string, string>) => {
    try {
        return await api.post(`${REGISTRY_API_URL}/auth/create-access-group/${companyIfricId}`,
            value,
            {
              headers: {
                "Content-Type": "application/json",
              },
        })

    } catch (error: any) {
        console.log('err from create access group ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const deleteAccessGroup = async (accessGroupId: string) => {
    try {
        return await api.delete(`${REGISTRY_API_URL}/auth/delete-access-group/${accessGroupId}`,{
            headers: {
              "Content-Type": "application/json",
            },
        });

    } catch (error: any) {
        console.log('err from delete access group ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const deleteCompanyUser = async (companyUserId: string) => {
    try {
        return await api.delete(`${REGISTRY_API_URL}/auth/delete-company-user/${companyUserId}`,{
            headers: {
              "Content-Type": "application/json",
            },
        });

    } catch (error: any) {
        console.log('err from delete access group ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};