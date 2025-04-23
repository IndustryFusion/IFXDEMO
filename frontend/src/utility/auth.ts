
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



import axios from "axios";
import api from "./jwt";
import { updatePopupVisible } from './update-popup';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;
const REGISTRY_API_URL =process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;
const REGISTRY_API_URL =process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;

export const fetchUserDetailsForRecoverPassword = async(email: string) => {
    try {
    const url = `${BACKEND_API_URL}/auth/get-user-details-by-email-recover-password/${email}`;
    // Fetch user data
    const response = await api.get(url, {
    headers: {
        "Content-Type": "application/json",
    }});
    return response.data;
    } catch(error: any) {
        console.log('err from update user details by email ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
        } else {
        throw error;
        }
    }
}

export const fetchUserDetails = async(email: string) => {
    try {
    
    const url = `${BACKEND_API_URL}/auth/get-user-details-by-email/${email}`;

    // Fetch user data
    const response = await api.get(url, {
    headers: {
        "Content-Type": "application/json",
    }});

    return response.data;
    } catch(error: any) {
        console.log('err from update user details by email ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
        } else {
        throw error;
        }
    }
}

export const updateUserAccessGroup = async(userId: string | string[] | undefined, userData: Record<string, any>) => {
    try {
    return await api.patch(`${BACKEND_API_URL}/auth/update-user-access-group/${userId}`,
        userData,
        {
          headers: {
            "Content-Type": "application/json",
        },
    })

    } catch(error: any) {
        console.log('err from update access group ',error);
        if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
        } else {
        throw error;
        }
    }
}

export const getUserDetails = async (user_email: string, company_ifric_id: string) => {
    try {
        return await api.get(`${BACKEND_API_URL}/auth/get-user-details`, {
            params: {
                user_email,
                company_ifric_id
            },
            headers: {
                "Content-Type": "application/json",
            },
        });
    } catch (error: any) {
        console.log('Error fetching user details:', error);
        if (error?.response?.status === 401 || error?.response?.status === 403) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
};


export const getUserProductAccess = async(userId: string | string[] | undefined) => {
    try {
        return await api.get(`${BACKEND_API_URL}/auth/get-user-product-access/${userId}`,{
            headers: {
              "Content-Type": "application/json",
            },
        });

    } catch(error: any) {
        console.log('err from fetch user details by id ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
        } else {
        throw error;
        }
    }
}

export const getCompanyAccessGroup = async(company_ifric_id: string) => {
    try {
        return await api.get(`${BACKEND_API_URL}/auth/get-company-access-group/${company_ifric_id}`,{
            headers: {
              "Content-Type": "application/json",
            },
        });
    
    } catch(error: any) {
        console.log('err from fetch user company access group ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
        } else {
        throw error;
        }
    }
}

export const getAccessGroupById = async(access_group_id: string) => {
    try {
        return await api.get(`${BACKEND_API_URL}/auth/get-access-group/${access_group_id}`,{
            headers: {
              "Content-Type": "application/json",
            },
        })
    
    } catch(error: any) {
        console.log('err from fetch access group by id ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
        } else {
        throw error;
        }
    }
}

export const getCompanyDetailsById = async(company_id: string) => {
    try {
        return await api.get(`${BACKEND_API_URL}/auth/get-company-details/${company_id}`,{
            headers: {
              "Content-Type": "application/json",
            }         
        })
    
    } catch(error: any) {
        console.log('err from fetch company details by id ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
        } else {
        throw error;
        }
    }
}

export const getCompanyDetailsByRecordId = async(company_id: string) => {
    try {
        return await api.get(`${BACKEND_API_URL}/auth/get-company-details-id/${company_id}`,{
            headers: {
              "Content-Type": "application/json",
            }         
        })
    
    } catch(error: any) {
        console.log('err from fetch company details by record id ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
        } else {
        throw error;
        }
    }
}

export const getCompanyDetailsByIfricId = async(company_ifric_id: string) => {
    try {
        return await api.get(`${BACKEND_API_URL}/auth/get-company-details/${company_ifric_id}`,{
            headers: {
              "Content-Type": "application/json",
            }         
        })
    
    } catch(error: any) {
        console.log('err from fetch company details by ifric id',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
        } else {
        throw error;
        }
    }
}

export const updateCompanyDetails = async(company_ifric_id: string, dataToSend: Record<string, any>) => {
    try {
        return await api.patch(
            `${BACKEND_API_URL}/auth/update-company/${company_ifric_id}`,
            dataToSend,
            {
              headers: {
                "Content-Type": "application/json",
              },
            }
        );
    } catch(error: any) {
        console.log('err from fetch company details by ifric id',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
        } else {
        throw error;
        }
    }
}

export const getCompanySubscriptionAndDppAccess = async (company_ifric_id: string) => {
    try {
        return await api.get(`${BACKEND_API_URL}/auth/get-company-subscription-and-subscription-dpp-access/${company_ifric_id}`,
            {
                headers: {
                    "Content-Type": "application/json",
                }
            }
        );
    } catch (error: any) {
        if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const createFreeSubscription = async (customer_id: string, plan_code: string) => {
    try {
        return await api.post(`${BACKEND_API_URL}/auth/create-free-subscription/${customer_id}/${plan_code}`,
            {
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );
    } catch (error: any) {
        if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
};

export const updateFreeSubscription = async (customer_id: string, plan_code: string) => {
    try {
        return await api.post(`${BACKEND_API_URL}/auth/update-free-subscription/${customer_id}/${plan_code}`,
            {
                headers: {
                    "Content-Type": "application/json",
                },
            }
        );
    } catch (error: any) {
        if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
};

export const createSubscriptionAndReturnUrl = async (data: any) => {
    try {
        const response = await api.post(
            `${BACKEND_API_URL}/auth/create-zoho-subscription`,
            data,
            {
                headers: {
                    "Content-Type": "application/json",
                },
                withCredentials: true,
            }
        );
        if (response.status === 201) {
            return response.data.url;    
        } else {
            throw new Error(response.data.message || 'Failed to create subscription hosted page');
        }
    } catch (error: any) {
        if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
            updatePopupVisible(true); 
        } else {
            throw error;
        }
    }
  };

export const updateZohoSubscription = async (subscription_data: any) => {
    try {
        return await api.patch(`${BACKEND_API_URL}/auth/update-zoho-subscription`,
            subscription_data,
            {
                headers: {
                    "Content-Type": "application/json",
                }
            }
        );

    } catch (error: any) {
        if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
            updatePopupVisible(true);
        } else {
            throw error;
        }
    }
}

export const fetchZohoSubscriptionsByCustomerId = async (zohoCustomerId: string) => {
    try {
        const response = await api.get(
            `${BACKEND_API_URL}/auth/get-customer-subscription/${zohoCustomerId}`,
            {
                headers: {
                    "Content-Type": "application/json",
                },
                withCredentials: true,
            }
        );
        if (response.status ===200) {
            return response.data;    
        } else {
            throw new Error(response.data.message || 'Failed to fetch subscriptions');
        }
    } catch (error: any) {
        if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
            updatePopupVisible(true); 
        } else {
            throw error;
        }
    }
};

export const getCompanyDetailsByIdForFirstTimeUser  = async (company_ifric_id: string, jwt: string) => {
    try {
        return await axios.get(`${BACKEND_API_URL}/auth/new-user-get-company-details/${company_ifric_id}`, {
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${jwt}`
            }
        });
    } catch (error: any) {
        console.log('err from fetch company details by id ', error);
    }
};

export const addCompanyProductByCompanyIfricId = async (data:any, jwt: string) => {
    try {
        const res =  await axios.post(
            `${BACKEND_API_URL}/auth/new-user-add-company-product`,
            {
                company_ifric_id: data.company_ifric_id,
                product_name: data.product_name,
                billing_id: data.billing_id
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${jwt}`
                }
            }
        );
        return res;
    } catch (error: any) {
        console.error('Error adding company product:', error);
        throw error; 
    }
};

export const getSubDppAccessByIfricId = async (company_ifric_id: string) => {
    try {
        const response = await api.get(
          `${REGISTRY_API_URL}/auth/get-subscription-dpp-access-by-company-ifric-id/${company_ifric_id}`,
          {
            headers: {
                "Content-Type": "application/json",
            }
          }
        );
        return response
      } catch (error: any) {
          if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
              updatePopupVisible(true); 
          } else {
              throw error;
          }
      }
  };

// export const getSubDppAccessByIfricId = async (company_ifric_id: string) => {
//   try {
//     const response = await axios.get(
//       `${REGISTRY_API_URL}/auth/get-subscription-dpp-access-by-company-ifric-id/${company_ifric_id}`,
//       {
//         headers: {
//           'Content-Type': 'application/json',
//         },
//       }
//     );
//     return response;
//   } catch (error: any) {
//     if (
//       error?.response &&
//       (error.response.status === 401 || error.response.status === 403)
//     ) {
//       updatePopupVisible(true);
//     } else {
//       throw error;
//     }
//   }
// };
