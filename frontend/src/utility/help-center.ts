import api from "./jwt";
import { updatePopupVisible } from './update-popup';
import { Ticket } from "@/redux/issue-tickets/issueTicketsSlice";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

export const postFile = async (formData: FormData) => {
    try {
        return await api.post(`${BACKEND_API_URL}/file`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    } catch (error: any) {
        console.log('err from fetch asset ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const updateHelpCenterTicket = async (ticket_key: string, descriptionJson: Record<string,any>) => {
    try {
        await api.patch(`${BACKEND_API_URL}/helpcenter/${ticket_key}`, {
            description: descriptionJson,
        });
    } catch (error: any) {
        console.log('err from fetch asset ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const createHelpCenterTicket = async (data: Record<string,any>) => {
    try {
        return await api.post(`${BACKEND_API_URL}/helpcenter`, data, {
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
        });
    } catch (error: any) {
        console.log('err from fetch asset ',error);
        if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
          updatePopupVisible(true);
        } else {
          throw error;
        }
    }
};

export const getHelpCenterTicket = async (company_ifric_id: string) => {
  try {
      return await api.get<Ticket[]>(`${BACKEND_API_URL}/helpcenter`, {
        params: { company_id: company_ifric_id, active: true },
        headers: { 'Content-Type': 'application/json' }
      });
  } catch (error: any) {
      console.log('err from fetch asset ',error);
      if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
      } else {
        throw error;
      }
  }
};