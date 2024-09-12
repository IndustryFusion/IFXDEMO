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

import axios from "axios";
const API_URL = process.env.NEXT_PUBLIC_IFRIC_REGISTRY_BACKEND_URL;

export const login = async (email: string, password: string) => {
    try {
        console.log('API_URL ',API_URL);
        const response = await axios.post(`${API_URL}/auth/login`, {
            email,
            password,
            product_name:"IFX Platform"
        });
        return response;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        } else {
            throw new Error("An unknown error occurred.");
        }
    }
};

export const register = async (data: any) => {
    try {
        const response = await axios.post(`${API_URL}/auth/create-company`, data);
        return response;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        } else {
            throw new Error("An unknown error occurred.");
        }
    }
};

export const verifyTemporaryCredentials = async (
    email: string,
    tempPassword: string,
    newPassword: string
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
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        } else {
            throw new Error("An unknown error occurred.");
        }
    }
};

export const logout = async (email:string) => {
    try {
        const response = await axios.post(`${API_URL}/auth/login`, {
            email
        });
        return response;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data;
        } else {
            throw new Error("An unknown error occurred.");
        }
    }
};

export const recoverPasswordEmail = async (email: string) => {
    try {
        const response = await axios.post(`${API_URL}/auth/recover-password-email`, { email });
        return response;
    } catch (error) {
        console.error('Error in recoverPasswordEmail:', error);
        throw error;
    }
};

export const recoverPassword = async (email: string, temporaryPassword: string, newPassword: string) => {
    console.log("LKDS$58898kjfs")
    try {
        const response = await axios.post(`${API_URL}/auth/recover-password`, {
            email,
            temporaryPassword,
            newPassword
        });
        console.log("response",response)
        return response.data;
    } catch (error) {
        if (axios.isAxiosError(error)) {
            throw error.response?.data || error.message;
        } else {
            throw new Error("An unknown error occurred.");
        }
    }
};