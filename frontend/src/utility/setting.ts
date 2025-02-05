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

export const cancelZohoSubscriptionBySubscriptionID = async (subscription_id: string) => {
  try {
    return await api.post(`${REGISTRY_API_URL}/auth/cancel-subscription-by-subscription-id/${subscription_id}`, {
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
  catch (error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}


export const reactivateZohoSubscriptionBySubscriptionID = async (subscription_id: string) => {
  try {
    return await api.post(`${REGISTRY_API_URL}/auth/reactivate-subscription-by-subscription-id/${subscription_id}`, {
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
  catch (error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const findAllLogs = async (company_ifric_id: string, count: number) => {
  try {
    return await api.get(`${BACKEND_API_URL}/log`, {
      params: {
        company_ifric_id,
        count
      },
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
  catch (error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const getCustomerAllInvoice = async (customer_id: string) => {
  try {
    const response = await api.get(`${REGISTRY_API_URL}/auth/get-customer-all-invoices/${customer_id}`, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  }
  catch (error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}

export const getCustomerLiveSubscription = async (customer_id: string) => {
  try {
    return await api.get(`${REGISTRY_API_URL}/auth/get-customer-live-subscription/${customer_id}`, {
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
  catch (error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else {
      throw error;
    }
  }
}


export const formatDate = (dateString: string) => {
  if (!dateString || dateString === "--") return "--";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "--";
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  } catch (error) {
    return "--";
  }
};