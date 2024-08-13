import moment from "moment";
import axios from "axios";
import { Schema } from "@/interfaces/assetTypes";
import { RefObject } from "react";
import { Toast } from "primereact/toast";
import { showToast } from "@/utility/toast";
import { generateQrCodeBlob } from "@/utility/qrCodes";
import {getCompanyIfricId} from "@/utility/asset"
import {fetchAccessGroupId } from "@/utility/indexed-db";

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

export const handleSubmit = async (
  event: React.FormEvent,
  formData: any,
  setValidateAsset: Function,
  toast: RefObject<Toast>,
  router: any,
  API_URL: string | undefined,
  currentTemplateID: string | null,
  assetCategory: string
) => {
  event.preventDefault();
  const accessGroup = await fetchAccessGroupId()

  if(!accessGroup?.create){
    showToast(toast, "error", "Access Denied", "You don't have permission to create assets.");
    return;
  }

  if (!API_URL) {
    showToast(toast, "error", "Configuration Error", "API URL is not defined.");
    return;
  }

  const productName = formData.product_name?.value || formData.product_name;
  const serialNumber = formData.asset_serial_number?.value || formData.asset_serial_number;

  if (!productName || !serialNumber) {
    setValidateAsset({
      product_name: !productName,
      asset_manufacturer_name: false,
      asset_serial_number: !serialNumber,
    });
    showToast(toast, "error", "Validation Error", "Product Name and Serial Number are required.");
    return;
  }
  
  const submissionData = {
    type: currentTemplateID, // ex: "https://industry-fusion.org/base/v0.1/laserCutter"
    company_ifric_id:  getCompanyIfricId(),
    properties: { ...formData }
  };
  delete submissionData.properties.type;
  delete submissionData.properties.title;
  delete submissionData.properties.description;

  //  eclass fields
  Object.keys(submissionData.properties).forEach(key => {
    if (key.startsWith('eclass')) {
      submissionData.properties[`eclass:${key}`] = submissionData.properties[key];
      delete submissionData.properties[key];
    }
  });
  //  asset_category and creation_date 
  submissionData.properties.asset_category = assetCategory;
  submissionData.properties.creation_date = moment().format("DD.MM.YYYY HH:mm:ss");

  if (currentTemplateID) {
    const base64TemplateID = btoa(currentTemplateID);
    try {
      const response = await axios.post(`${API_URL}/asset/${base64TemplateID}`, submissionData, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        withCredentials: true,
      });
      if (response.data.success) {
        showToast(toast, "success", "Success", "Asset created successfully");
        const assetId = response.data.id; 
        // Generate and upload QR code
        const qrCodeResult = await generateQrCode(assetId, API_URL, toast);
        if (qrCodeResult) {
          showToast(toast, "success", "Success", "QR code generated and uploaded successfully");
        }
        setTimeout(() => {
          router.push('/asset-overview');
        }, 1000);
      } else {
        showToast(toast, "error", "Error", response.data.message);
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        console.error("Error response:", error.response?.data);
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        console.error("Error:", error);
        showToast(toast, "error", "Error", error.toString());
      }
    }
  } else {
    showToast(toast, "error", "Error", "Template ID is missing");
  }
};

export const generateQrCode = async (assetId: string, API_URL: string, toast: RefObject<Toast>) => {
  const qrCodeLink = `https://dev-passport.ifric.org/${assetId}`;
  try {
    const blob = await generateQrCodeBlob(
      qrCodeLink,
      "#000000", // dotsColor
      "#ffffff", // backgroundColor
      "#000000", // markerBorderColor
      "#000000", // markerCenterColor
      "dots", // style
      300, // size
      ""
    );
    if (!blob) {
      throw new Error("Failed to generate QR code blob");
    }
    const fileName = `QRCode_${assetId}.jpg`;
    const file = new File([blob], fileName, { type: "image/jpeg" });
    const formFileData = new FormData();
    formFileData.append("file", file, fileName);
    const response = await axios.post(API_URL + "/file", formFileData, {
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
    } else {
      throw new Error("Server response does not contain a URL");
    }
  } catch (error) {
    console.error("Error generating QR code:", error);
    showToast(toast, "error", "Error", "Failed to generate QR code");
    return null;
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
