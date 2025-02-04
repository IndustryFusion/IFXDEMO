//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//    http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import { showToast } from "@/utility/toast";
import { updatePopupVisible } from "@/utility/update-popup";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;


export const login = async (email: string, password: string,toast:any) => {
    try {
        console.log('API_URL ',API_URL);
        const response = await axios.post(`${API_URL}/auth/login`, {
            email,
            password,
            product_name:"IFRIC Dashboard"
        });
        return response;
    } catch (error: any) {
        console.error("Error while login", error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else if (axios.isAxiosError(error) && error.response) {
          showToast(toast, "error", "Error while login", error.response.data.message );
        } else {
          showToast(toast, "error", "Error while login", error.toString());
        }
        throw error;
      }
};

export const register = async (data: any,toast:any) => {
    try {
        const response = await axios.post(`${API_URL}/auth/create-company`, data);
        return response;
    } catch (error: any) {
        console.error("Error while register", error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else if (axios.isAxiosError(error) && error.response) {
          showToast(toast, "error", "Error while register", error.response.data.message );
        } else {
          showToast(toast, "error", "Error while register", error.toString());
        }
        throw error;
      }
};

export const verifyTemporaryCredentials = async (
    email: string,
    tempPassword: string,
    newPassword: string,
    toast:any
) => {
    try {
        const payLoad = {
            email: email,
            oldPassword: tempPassword,
            newPassword: newPassword,
        };
        const response = await axios.patch(`${API_URL}/auth/update-password`, payLoad);
        console.log("response", response);
        return response.data;
    }catch (error: any) {
        console.error("Error while verify temporary credentials", error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else if (axios.isAxiosError(error) && error.response) {
          showToast(toast, "error", "Error while verify temporary credentials", error.response.data.message );
        } else {
          showToast(toast, "error", "Error while verify temporary credentials", error.toString());
        }
        throw error;
      }
};

export const logout = async (email:string,toast:any) => {
    try {
        const response = await axios.post(`${API_URL}/auth/login`, {
            email
        });
        return response;
    } catch (error: any) {
        console.error("Error while logout", error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else if (axios.isAxiosError(error) && error.response) {
          showToast(toast, "error", "Error while logout", error.response.data.message );
        } else {
          showToast(toast, "error", "Error while logout", error.toString());
        }
        throw error;
      }
};

export const recoverPasswordEmail = async (email: string,toast:any) => {
    try {
        const response = await axios.post(`${API_URL}/auth/recover-password-email`, { email });
        return response;
    } catch (error: any) {
        console.error("Error in recoverPasswordEmail:", error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else if (axios.isAxiosError(error) && error.response) {
          showToast(toast, "error", "Error in recoverPasswordEmail:", error.response.data.message );
        } else {
          showToast(toast, "error", "Error in recoverPasswordEmail:", error.toString());
        }
        throw error;
      }
};

export const recoverPassword = async (email: string, temporaryPassword: string, newPassword: string,toast:any) => {
    try {
        const response = await axios.post(`${API_URL}/auth/recover-password`, {
            email,
            temporaryPassword,
            newPassword
        });
        console.log("response",response)
        return response.data;
    } catch (error: any) {
        console.error("Error in recoverPassword:", error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else if (axios.isAxiosError(error) && error.response) {
          showToast(toast, "error", "Error in recoverPassword:", error.response.data.message );
        } else {
          showToast(toast, "error", "Error in recoverPassword:", error.toString());
        }
        throw error;
      }
};