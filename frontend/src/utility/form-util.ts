import moment from "moment";
import axios from "axios";
import { Schema } from "@/interfaces/assetTypes";
import { Dispatch, RefObject, SetStateAction } from "react";
import { Toast } from "primereact/toast";
import { showToast } from "@/utility/toast";
import {getCompanyIfricId, mapBackendDataToAsset} from "@/utility/asset";
import api from "./jwt";
import { updatePopupVisible } from './update-popup';
import DOMPurify from 'dompurify';
import { getAccessGroup } from "./indexed-db";
import { generateQrCodeBlob } from "./qrCodes";

interface FileOperationConfig {
  API_URL: string;
  toast: React.RefObject<Toast>;
}

interface FileOperationResponse {
  success: boolean;
  data?: any;
  error?: string;
}

const environment = process.env.NEXT_PUBLIC_ENVIRONMENT
const API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL || '';
export const handleFocus = (key: string, setFocusedFields: Function) => {
  setFocusedFields((prev: any) => ({ ...prev, [key]: true }));
};

export const handleBlur = (key: string, setFocusedFields: Function) => {
  setFocusedFields((prev: any) => ({ ...prev, [key]: false }));
};

export const handleChange = (key: string, value: any, setFormData: Function, formData: any, schema: Schema | null) => {
  const fieldType = schema?.properties[key]?.type;
  setFormData({ ...formData, [key]: { value, type: fieldType } });
  if (key === "file") {
    const file = value as File;
    setFormData({ ...formData, [key]: file });
  } else {
    setFormData({ ...formData, [key]: value });
  }
};

export const handleUpload = async (
  file: any,
  key: string,
  setFileLoading: Function,
  setFormData: Function,
  formData: any,
  API_URL: string,
  toast: RefObject<Toast>
) => {
  if (!file) return;
  if (!API_URL) {
    showToast(toast, "error", "Configuration Error", "API URL is not defined.");
    return;
  }

  setFileLoading((prevLoading: any) => ({ ...prevLoading, [key]: true }));
  const formFileData = new FormData();
  formFileData.append("file", file);
  try {
    const companyIfricId = await getCompanyIfricId();
    if (!companyIfricId) {
      throw new Error("Company IFRIC ID is missing");
    }

    const response = await fetch(API_URL + "/file", {
      method: "POST",
      body: formFileData,
    });

    const responseText = await response.text();

    let url;
    try {
      //  parse as JSON
      const jsonData = JSON.parse(responseText);
      url = jsonData.url;
    } catch (e) {
      // If not JSON, it's a direct URL
      url = responseText;
    }

    if (url) {
      setFormData({ ...formData, [key]: url });
      showToast(toast, "success", "File Upload", "File uploaded successfully");
      return url;
    } else {
      throw new Error("No URL in response");
    }
  } catch (error: any) {
    if (error?.response && error?.response?.status === 401) {
      updatePopupVisible(true);
    } else if (axios.isAxiosError(error) && error.response) {
      showToast(toast, "error", "Error", error.response.data.message );
    } else {
      showToast(toast, "error", "Error", error.message || "Error uploading file");
    }
  } finally {
    setFileLoading((prevLoading: any) => ({ ...prevLoading, [key]: false }));
  }
};

export const handleDraftSave =async(
  API_URL: string | undefined,
  toast: RefObject<Toast>,
  formData:any,
  setDraftCreated:Dispatch<SetStateAction<boolean>>,
  currentTemplateType:string | null
)=>{

  const userData = await getAccessGroup();
  const userEmail = userData?.user_email;
  let draftData ;
  const nonEmptyValues = Object.fromEntries(
    Object.entries(formData).filter(([key, value]) => value != null && value !== "")
   );
   function hasNonEmptyValue(obj) {
    return Object.values(obj).some(value => value !== "");
    }
  

  if(hasNonEmptyValue(formData)){
    const {type,creation_date,id, created_at,_id,meta_data, draft_type, company_id, draft_name,company_ifric_id,__v,...propsWithoutMeta} = nonEmptyValues;
    const normalizedProps = normalizeTranslations(propsWithoutMeta,getTranslationValue);
    draftData = {
      type: currentTemplateType, 
      user_email: userEmail,
      company_ifric_id:  await getCompanyIfricId(),
      properties: { ...normalizedProps}
    }
   
  }
  try{
    const response = await api.post(`${API_URL}/product-pdt-draft`, draftData, {
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            withCredentials: true,
          })
          console.log("response here for draft", response);
          if(response?.data){
            setDraftCreated(true);
            return response;
          }else{
            showToast(toast, "error", "Error",response?.data?.message );
          }     
  }catch (error: any) {
    console.error("Error saving draft:", error);
    if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
      updatePopupVisible(true);
    } else if (axios.isAxiosError(error) && error.response) {
      showToast(toast, "error", "Error uploading file", error.response.data.message );
    } else {
      showToast(toast, "error", "Error uploading file", error.toString());
    }
  }
}

export const handleSubmit = async (
  event: React.FormEvent,
  formData: any,
  toast: RefObject<Toast>,
  router: any,
  API_URL: string | undefined,
  currentTemplateType: string | "",
  assetCategory: string,
  template_mongo_id: string,
  node_type: string
) => {
  event.preventDefault();
  if (!API_URL) {
    showToast(toast, "error", "Configuration Error", "API URL is not defined.");
    return;
  }

  const transformedProperties = Object.entries(formData).reduce<Record<string, any>>((acc, [key, value]) => {
    let newKey = key;
    if (key.startsWith('eclass:') || key.startsWith('eclass#')) {
      newKey = `eclass:${key.split(/eclass[:#]/)[1]}`;
    }
    const hasTranslations = formData[`${key}_translations`];
   
    if (hasTranslations) {
      acc[newKey] = formData[`${key}_translations`];
    }
    else if (!key.endsWith('_translations') && key !== 'assetCertify') {
      acc[newKey] = value;
    }
    return acc;
  }, {});
 
  const productName = formData.product_name_translations?.english?.value ||  formData.product_name?.english?.value ||  formData.product_name;
  const serialNumber = formData.asset_serial_number;
  const userData = await getAccessGroup();
  const userEmail = userData.user_email;
  const companyIfricId = userData.company_ifric_id;
 
  const submissionData = {
    type: currentTemplateType, // ex: "https://industry-fusion.org/base/v0.1/laserCutter"
    company_ifric_id:  companyIfricId,
    user_email:userEmail,
    import_mode:"Single",
    crud_mode: "create",
    assetCertify: formData.assetCertify,
    properties: {
      ...transformedProperties,
      asset_category: assetCategory,
      creation_date: moment().format("DD.MM.YYYY HH:mm:ss")
    }
  };

  console.log("submissionData", submissionData)
 
  template_mongo_id = btoa(currentTemplateType);
  if (!productName || !serialNumber) {
    showToast(toast, "error", "Validation Error", "Product Name and Serial Number are required.");
    return;
  }
 
  if (currentTemplateType) {
    try {
      const response = await api.post(`${API_URL}/asset/new-pdt-creation/${template_mongo_id}`, submissionData, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      });
 
      if (response.data.success) {
        const getResponse = await api.get(`${API_URL}/asset/${response.data.id}`, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        });
        const finalData = mapBackendDataToAsset([getResponse.data]);
        showToast(toast, "success", "Success", "Asset created successfully");
        return finalData[0];
      } else {
        showToast(toast, "error", "Error", response.data.message);
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        if (error?.response && error?.response?.status === 401) {
          updatePopupVisible(true);
        } else {
          showToast(toast, "error", "Error", error?.response?.data.message);
        }
      } else {
        showToast(toast, "error", "Error", error.toString());
      }
    }
  } else {
    showToast(toast, "error", "Error", "Template ID is missing");
  }
};

export const handleReset = (event: React.MouseEvent, formData: any, setFormData: Function, schema: Schema | null, uploadedFileKeys: string[], setFileUploadKey: Function, toast: RefObject<Toast>) => {
  event.preventDefault();
  const newFormData = JSON.parse(JSON.stringify(formData));
  setFileUploadKey((prevKey: number) => prevKey + 1);
  Object.keys(schema?.properties || {}).forEach((key) => {
    const property = schema?.properties[key];
    if (property && typeof property === "object" && property.contentMediaType) {
      if (uploadedFileKeys.includes(key)) {
        newFormData[key] = "";
      } else {
        newFormData[key] = null;
      }
    } else {
      if (newFormData.hasOwnProperty(key)) {
        typeof newFormData[key] === "number" ? (newFormData[key] = 0) : (newFormData[key] = "");
      }
    }
  });
  setFormData(newFormData);
  showToast(toast, "success", "Reset Success", "Form resetted successfully");
};

export const updateDraftById = async (draftId: string, updatedData: any, toast: RefObject<Toast>) => {
  const userData = await getAccessGroup();
  if (!userData) {
    throw new Error('User data not found');
  }
  const userEmail = userData.user_email;

  const updatedDataWithEmail = {
    ...updatedData,
    user_email: userEmail
  };

  try {
    const response = await axios.patch(`${API_URL}/product-pdt-draft/update-draft-by-id/${draftId}`, updatedDataWithEmail);

    return response.data;
  } catch (error:any) {
    console.error("Error updating draft:", error);
	  if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
      updatePopupVisible(true);
    }else if (axios.isAxiosError(error) && error.response) {
	  showToast(toast, "error", "Error", error.response.data.message );
    } else {
      showToast(toast, "error", "Error", "Failed to update draft");
    }
    throw error;
   }
};

export const deleteDraftById = async (draftId: string, toast: RefObject<Toast>) => {
  console.log("draftId",draftId)
  try {
    await axios.delete(`${API_URL}/product-pdt-draft/delete-draft-by-id/${draftId}`);
    showToast(toast, "success", "Success", "Draft deleted successfully");
  } catch (error) {
    console.error("Error deleting draft:", error);
    if (axios.isAxiosError(error)) {
      console.error("Error response:", error.response?.data);
      if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
      } else {
        showToast(toast, "error", "Error", error.response?.data.message);
      }
    } else {
      showToast(toast, "error", "Error", "Failed to delete draft");
    }
    throw error;
  }
};
export function getUniqueCategories(drafts:{}) {
  const uniqueCategories = [...new Set(drafts.map(draft => getAssetTypeDisplay(draft.type)))];
  return uniqueCategories.map(category => ({ label: category, value: category }));
}

export function getAssetTypeDisplay(type: string): string {
  if (!type) return 'Unknown';
  const rawType = type.split('/').pop()?.replace(/([A-Z])/g, ' $1').trim() || '';
  return rawType
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

export function formatDateFull(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

export const fetchAssetDraftsByCompanyIfricId = async (API_URL: string, toast: RefObject<Toast>) => {
  try {
    const companyIfricId = await getCompanyIfricId(); 
    if (!companyIfricId) {
      throw new Error('Company IFRIC ID is missing');
    }

    const response = await axios.get(`${API_URL}/product-pdt-draft/get-all-draft/${companyIfricId}`, {
      headers: {
        'Content-Type': 'application/json'
      },
      withCredentials: true
    });
    if (response.status === 200) {
      return response.data;
    } 
  } catch (error: any) {
    console.error('Error fetching asset drafts:', error);
    if (axios.isAxiosError(error)) {
      if (error?.response && error?.response?.status === 401 || error?.response?.status === 403) {
        updatePopupVisible(true);
      } else {
        showToast(toast, "error", "Fetch Error", error.response?.data.message);
      }
    } else {
      showToast(toast, "error", "Error", error.message || "Failed to fetch asset drafts");
    } 
    throw error;
  }
};
export function normalizeTranslations(
  data: Record<string, any>,
  getTranslationValue: (obj: any) => string
): Record<string, any> {
  const out: Record<string, any> = {};

  for (const [key, val] of Object.entries(data)) {
    if (key.endsWith("_translations")) {
      out[key] = val;
    } else if (
      data.hasOwnProperty(`${key}_translations`) &&
      typeof val === "object"
    ) {
      out[key] = getTranslationValue(val);
    } else {
      out[key] = val;
    }
  }

  return out;
}
export const getTranslationValue = (field: any): string => {

  if (!field) return '';
  if(field === "NULL" || field === undefined){
    return "--"
  }
  
  if (typeof field === 'object') {
    const defaultTranslation = Object.entries(field).find(([_, trans]: [string, any]) => trans.default);
    if (defaultTranslation) {
      return defaultTranslation[1].value;
    }
    const firstTranslation = Object.values(field)[0];
    return firstTranslation?.value || '';
  }
  
  return field;
};
export const handleModelDraftSave = async (
  API_URL: string,
  toast: RefObject<Toast>,
  setDraftDialog: Dispatch<SetStateAction<boolean>> | undefined,
  formData: any,
  setDraftCreated: Dispatch<SetStateAction<boolean>>,
  modelObjecType: string | null
)  => {
  const nonEmptyValues = Object.fromEntries(
    Object.entries(formData).filter(([_, value]) => value != null && value !== "")
  );
  const {_id,draft_name,company_ifric_id: _company,created_at,__v,type,creation_date,id, draft_type,meta_data, company_id,company_ifric_id,...propsWithoutMeta} = nonEmptyValues;
  const normalizedProps = normalizeTranslations(propsWithoutMeta,getTranslationValue);

  const userData = await getAccessGroup();
  if (!userData) {
    throw new Error('User data not found');
  }
  const userEmail = userData.user_email;
  
  const draftData = {
    type: modelObjecType,
    company_ifric_id: await getCompanyIfricId(),
    user_email: userEmail,
    properties: { ...normalizedProps },
    isDraft: true,
  };

  try {
    const response = await axios.post(`${API_URL}/model-pdt-draft`, draftData, {
      headers: { "Content-Type": "application/json" },
    });
    if (response.status === 201 || response.status === 200) {
      setDraftDialog?.(false); 
      setDraftCreated(true);
      return response
    }
  } catch (error) {
    console.log("error",error)
    if (axios.isAxiosError(error)) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        showToast(toast, "error", "Error", error.response?.data.message);
      }
    } else {
      showToast(toast, "error", "Error", "Failed to save model draft");  
    }
  }
};

/**
 * Deletes a draft by its ID
 * @param id Draft ID
 */
export const deleteModelDraftById = async (id: string, toast: RefObject<Toast>) => {
  try {
    const response = await axios.delete(`${API_URL}/model-pdt-draft/delete-draft-by-id/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Deletes a draft by its name
 * @param draftName Name of the draft
 */
export const deleteModelDraftByName = async (draftName: string) => {
  try {
    const response = await axios.delete(`${API_URL}/model-pdt-draft/delete-draft-by-name/${draftName}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Retrieves a draft by its ID
 * @param id Draft ID
 */
export const getModelDraftById = async (id: string) => {
  try {
    const response = await axios.get(`${API_URL}/model-pdt-draft/get-draft-by-id/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

/**
 * Updates a draft by its ID
 * @param id Draft ID
 * @param data Updated draft data
 */
export const updateModelDraftById = async (id: string, data: any, toast: RefObject<Toast>) => {
  const userData = await getAccessGroup();
  if (!userData) {
    throw new Error('User data not found');
  }
  const userEmail = userData.user_email;

  const dataWithEmail = {
    ...data,
    user_email: userEmail
  };

  try {
    const response = await axios.patch(`${API_URL}/model-pdt-draft/update-draft-by-id/${id}`, dataWithEmail);
    console.log("response",response)
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error) && error.response?.status === 413) {
      toast.current?.show({
        severity: 'error',
        summary: 'Update failed',
        detail: 'Payload too large—stripped out meta_data and other internals.',
      });
    }
    throw error;
  }
};

export  const convertToSubmissionFormat = (data: Record<string, any>): Record<string, any> => {
  return Object.entries(data).reduce((acc, [key, value]) => {
    if (value && typeof value === 'object' && 'english' in value && value.english?.default) {
      acc[key] = value.english.value;
    } else {
      acc[key] = value;
    }
    return acc;
  }, {} as Record<string, any>);
};

type FormDataValue = string | number | boolean | null | undefined | object | Array<any>;
type FormData = Record<string, FormDataValue>;

export const hasFormData = (
  formData: FormData,
  excludeFields: string[] = ['type', 'title', 'description']
): boolean => {
  return Object.entries(formData).some(([key, value]) => {
    if (excludeFields.includes(key)) {
      return false;
    }
    if (Array.isArray(value)) {
      return value.length > 0;
    }
    if (value && typeof value === 'object') {
      return Object.values(value).some(v => v !== null && v !== undefined && v !== '');
    }

    return value !== null && value !== undefined && value !== '';
  });
};

export const getAllModelsByCompanyIfricId = async (API_URL: string | undefined,toast: RefObject<Toast>) => {
  try {
    const companyIfricId = await getCompanyIfricId();
    if (!companyIfricId) {
      throw new Error("Company IFRIC ID is missing");
    }

    const response = await axios.get(`${API_URL}/model-pdt-draft/get-all-draft/${companyIfricId}`, {
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
    });
    console.log("response here is in drafts", response);
    
    if (response.status === 200) {
      return response.data; 
    }
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        showToast(toast, "error", "Fetch Error", error.response?.data.message);
      }
    } else {
      showToast(toast, "error", "Error", error.message || "Failed to fetch all models draft");
    }

    throw error; 
  }
};

export const sanitizePlainText = (text: string | any): string => {
  if (!text) return '';
  const textString = String(text);
  // Remove potentially dangerous HTML/script tags and encode special characters
  return textString
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

export const sanitizeHtml = (html: string | any): string => {
  if (!html) return '';
  if (typeof html !== 'string') {
    html = String(html);
  }
  
  // Configure DOMPurify with allowed tags and attributes
  const config = {
    ALLOWED_TAGS: [
      'p', 'br', 'b', 'i', 'em', 'strong', 'u', 'ul', 'ol', 'li',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'a', 'span'
    ],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'style', 'class'],
    ALLOWED_STYLES: {
      '*': ['color', 'font-size', 'font-weight', 'font-style', 'text-decoration']
    }
  };

  return DOMPurify.sanitize(html, config);
};

export const getDisplayValue = (val: any): string => {

  if (!val || val === "NULL") {
    return "";
  }

  if (val.english?.value !== undefined) {
    return String(val.english.value);
  }

  if (typeof val === "number" || typeof val === "string") {
    return String(val);
  }

  return "";
};
export const getFileByNameUtil = async (fileName: string,{ API_URL, toast }: FileOperationConfig): Promise<FileOperationResponse> => {
  try {
    const response = await axios.get(`${API_URL}/file/by-name/${fileName}`, {
      responseType: 'blob'
    });

    if (response.status === 200 && response.data) {
      const objectUrl = URL.createObjectURL(response.data);
      return {success: true,data: objectUrl};
    }

  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        showToast(toast, "error", "Fetch Error", error.response?.data.message);
      }
    } else {
      showToast(toast, "error", "Error", "Failed to load file");
    }
    return {success: false,error: 'Failed to fetch file'};
  }
};

export const handleAssetDraftSave =async(
  API_URL: string | undefined,
  toast: RefObject<Toast>,
  setDraftDialog:Dispatch<SetStateAction<boolean>>,
  formData:any,
  setDraftCreated:Dispatch<SetStateAction<boolean>>,
  currentTemplateType:string | null
)=>{

  let draftData ;
  const nonEmptyValues = Object.fromEntries(
    Object.entries(formData).filter(([key, value]) => value != null && value !== "")
   );
   function hasNonEmptyValue(obj:{}) {
    return Object.values(obj).some(value => value !== "");
    }
  

  if(hasNonEmptyValue(formData)){

    draftData = {
      type: currentTemplateType, 
      company_ifric_id:  await getCompanyIfricId(),
      properties: { ...nonEmptyValues}
    }
   
    setDraftDialog(true);
  }
  try{
    const response = await api.post(`${API_URL}/product-pdt-draft`, draftData, {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    withCredentials: true,})
  if(response?.data){
    showToast(toast, "success", "Success", "Draft created successfully");
    setDraftDialog(false);
    setDraftCreated(true);
  }else{
    showToast(toast, "error", "Error",response?.data?.message );
  }       
  }
  
  catch (error: any) {
    if (axios.isAxiosError(error)) {
      console.error("Error response:", error.response?.data);
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        showToast(toast, "error", "Error", error.response?.data.message);
      }
    } else {
      console.error("Error:", error);
      showToast(toast, "error", "Error", "Failed to save draft");
    }
    throw error;
  }
}

export const fetchDraftById = async (draftId: string) => {
  try {
    const response = await axios.get(`${API_URL}/product-pdt-draft/get-draft-by-id/${draftId}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getNonModelProperties = (schema: Schema | null) => {
  if (!schema) return [];

  const res = Object.keys(schema.properties).filter(
    (key) =>
      schema.properties[key].model === false &&
      (schema.properties[key].readOnly !== true) &&
      schema.properties[key].segment !== "component"
  );

  return res;
};

export const getModelProperties = (schema: Schema, keys: string[]) => {
  return keys.filter((key) => schema.properties[key].model !== false);
};

export const generateQrCode = async (assetId: string, API_URL: string, toast: RefObject<Toast>) => {
  const baseUrl = environment === 'production'? 'https://passport.ifric.org' : 'https://dev-passport.ifric.org';
  const qrCodeLink = `${baseUrl}/${assetId}`;
  try {
    const blob = await generateQrCodeBlob(
      qrCodeLink,
      "#000000", // dotsColor
      "#ffffff", // backgroundColor
      "#000000", // markerBorderColor
      "#000000", // markerCenterColor
      "square", // style
      300, // size
      ""
    );
    if (!blob) {
      throw new Error("Failed to generate QR code blob");
    }
    const fileName = `QRCode_${assetId}.png`;
    const file = new File([blob], fileName, { type: "image/png" });
    const formFileData = new FormData();
    formFileData.append("file", file, fileName);
    const response = await api.post(API_URL + "/file", formFileData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    if (response.status === 201) {
      return {
        url: response.data,
        fileName: fileName,
        status: response.status,
      };
    }
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      if (error?.response && error?.response?.status === 401) {
        updatePopupVisible(true);
      } else {
        showToast(toast, "error", "Error", error?.response?.data.message );
      }
    } else {
      showToast(toast, "error", "Error", error.message || "Failed to generate QR code");
    }
    return null;
  }
};
