import moment from "moment";
import axios from "axios";
import { Schema } from "@/interfaces/assetTypes";
import { Dispatch, RefObject, SetStateAction } from "react";
import { Toast } from "primereact/toast";
import { showToast } from "@/utility/toast";
import {getCompanyIfricId} from "@/utility/asset";
import api from "./jwt";
import { updatePopupVisible } from './update-popup';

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
    console.log("API_URL",API_URL)
    const response = await fetch(API_URL + "/file", {
      method: "POST",
      body: formFileData,
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      const result = await response.json();
      setFormData({ ...formData, [key]: result.url });
    } else {
      const text = await response.text();
      setFormData({ ...formData, [key]: text });
    }
    showToast(toast, "success", "File Upload", "File uploaded successfully");
  } catch (error: any) {
    console.error("Error uploading file:", error);
    showToast(toast, "error", "Error uploading file", error.toString());
  } finally {
    setFileLoading((prevLoading: any) => ({ ...prevLoading, [key]: false }));
  }
};


export const handleDraftSave =async(
  API_URL: string | undefined,
  toast: RefObject<Toast>,
  setDraftDialog:Dispatch<SetStateAction<boolean>>,
  formData:any,
  setDraftCreated:Dispatch<SetStateAction<boolean>>,
  currentTemplateType:string | null
)=>{

  console.log("formData here",formData);
  let draftData ;
  const nonEmptyValues = Object.fromEntries(
    Object.entries(formData).filter(([key, value]) => value != null && value !== "")
   );
   function hasNonEmptyValue(obj) {
    return Object.values(obj).some(value => value !== "");
    }
  

  if(hasNonEmptyValue(formData)){
    console.log("nonEmptyValues", nonEmptyValues);
    draftData = {
      type: currentTemplateType, 
      company_ifric_id:  await getCompanyIfricId(),
      properties: { ...nonEmptyValues}
    }
   
    setDraftDialog(true);
  }
try{
  const response = await api.post(`${API_URL}/asset-draft`, draftData, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          withCredentials: true,
        })
        console.log("response here for draft", response?.data);
        if(response?.data){
          showToast(toast, "success", "Success", "Draft created successfully");
          setDraftDialog(false);
          setDraftCreated(true);
        }else{
          showToast(toast, "error", "Error",response?.data?.message );
        }     
}catch (error: any) {
      if (axios.isAxiosError(error)) {
        console.error("Error response:", error.response?.data);
        if (error?.response && error?.response?.status === 401) {
          updatePopupVisible(true);
        } else {
          showToast(toast, "error", "Error", error.response?.data.message);
        }
      } else {
        console.error("Error:", error);
        showToast(toast, "error", "Error", error.toString());
      }
    }
}

export const handleSubmit = async (
  event: React.FormEvent,
  formData: any,
  toast: RefObject<Toast>,
  router: any,
  API_URL: string | undefined,
  currentTemplateType: string | null,
  assetCategory: string,
  template_mongo_id: string ,// Added mongo template id parameter
) => {
  event.preventDefault();
  if (!API_URL) {
    showToast(toast, "error", "Configuration Error", "API URL is not defined.");
    return;
  }

  const productName = formData.product_name?.value || formData.product_name;
  const serialNumber = formData.asset_serial_number?.value || formData.asset_serial_number;
  const submissionData = {
    type: currentTemplateType, // ex: "https://industry-fusion.org/base/v0.1/laserCutter"
    company_ifric_id:  await getCompanyIfricId(),
    properties: { ...formData}
  };
  template_mongo_id= btoa(template_mongo_id)
  console.log("submissionData",submissionData)
  //  asset_category and creation_date 
  submissionData.properties.asset_category = assetCategory;
  submissionData.properties.creation_date = moment().format("DD.MM.YYYY HH:mm:ss");

 
  console.log("formData in submit here", formData );
  if (!productName || !serialNumber) {
    showToast(toast, "error", "Validation Error", "Product Name and Serial Number are required.");
    return;
  }
  
  if (currentTemplateType) {
    try {
      const response = await api.post(`${API_URL}/asset/${template_mongo_id}`, submissionData, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      });
      console.log("response ifric id",response)
      if (response.data.success) {
        showToast(toast, "success", "Success", "Asset created successfully");
        setTimeout(() => {
          router.push('/asset-overview');
        }, 500);
      } else {
        showToast(toast, "error", "Error", response.data.message);
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        console.error("Error response:", error.response?.data);
        if (error?.response && error?.response?.status === 401) {
          updatePopupVisible(true);
        } else {
          showToast(toast, "error", "Error", error.response?.data.message);
        }
      } else {
        console.error("Error:", error);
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
