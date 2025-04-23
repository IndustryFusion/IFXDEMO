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

import jsQR from 'jsqr';
import QRCodeStyling, { DotType } from "qr-code-styling";
import { fetchQrCodeByLevel } from './asset';
import { updatePopupVisible } from './update-popup';

const environment = process.env.NEXT_PUBLIC_ENVIRONMENT;
export const readQRCodeFromImage = (imageBlob: Blob): Promise<string | null> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (context) {
          canvas.width = image.width;
          canvas.height = image.height;
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code) {
            resolve(code.data);
          } else {
            resolve(null);
          }
        } else {
          reject(new Error('Could not get canvas context'));
        }
      };
      image.src = reader.result as string;
    };
    reader.readAsDataURL(imageBlob);
  });
};


export const generateQrCodeBlob = async (
  link: string,
  dotsColor: string,
  backgroundColor: string,
  markerBorderColor: string,
  markerCenterColor: string,
  style: DotType,
  size: number,
  logoPath: string
): Promise<Blob | null> => {
  const QRCodeStyling = (await import("qr-code-styling")).default;

  const qrCode = new QRCodeStyling({
    width: size,
    height: size,
    type: "svg",
    data: link,
    image: "/industryFusion_icon-removebg-preview.png",
    dotsOptions: { color: dotsColor, type: style },
    backgroundOptions: { color: backgroundColor },
    cornersSquareOptions: { color: markerBorderColor },
    cornersDotOptions: { color: markerCenterColor },
    imageOptions: {
      crossOrigin: "anonymous",
      margin: 10,
    },
  });

  try {
    const blob = await qrCode.getRawData("png"); 
    return blob;
  } catch (error) {
    return null;
  }
};






export const getQrBaseUrl = (): string => {
  return environment === "production"
    ? "https://passport.ifric.org"
    : "https://dev-passport.ifric.org";
};


export const formatQrLink = (qrLink: string): string => {
  if (!qrLink) return '';
  
  if (qrLink.includes('://')) {
    return qrLink;
  }
  
  const baseUrl = getQrBaseUrl();
  return `${baseUrl}/${qrLink}`;
};


export const getAssetQrUrl = (assetId: string): string => {
  if (!assetId) return '';
  return `${getQrBaseUrl()}/${assetId}`;
};


export const getModelQrUrl = (companyId: string, modelName: string): string => {
  if (!companyId || !modelName) return '';
  return `${getQrBaseUrl()}/${companyId}/${modelName}`;
};


export interface QrStyleOptions {
  dotsColor: string;
  backgroundColor: string;
  markerBorderColor: string;
  markerCenterColor: string;
  style: string;
}

export interface QrMetadata extends QrStyleOptions {
  brand_accent_color: string;
  company_logo: null;
  ifric_watermark: any;
  styling_properties: any;
  qrContent?: string;
  assetId?: string;
  createdAt?: string;
  source?: string;
}


export const fetchQrCodeMetadata = async (productName: string, companyIfricId: string, source?: string): Promise<QrMetadata | null> => {
  try {
    // Determine the level based on the source
    const level = source === "fromSettings" ? "global" : productName;
    
    const response = await fetchQrCodeByLevel(level, companyIfricId);
    if (response?.data && response.data.length > 0) {
      const qrData = response.data[0];
      return qrData;
    }
    return null;
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return null;
    }
    if (error?.response && (error?.response?.status === 401 || error?.response?.status === 403)) {
      updatePopupVisible(true);
    }
    return null;
  }
};


export const fetchGlobalQrCodeMetadata = async (level: string, companyId: string): Promise<QrMetadata | null> => {
  try {
    if (!companyId) return null;
    
    const metaResponse = await fetchQrCodeByLevel(level, companyId);
    if (metaResponse?.data && metaResponse.data.length > 0) {
      
      return metaResponse.data[0];
    }
  } catch (error) {
    console.log("Error fetching global QR code metadata:", error);
  }
  
  return null;
};


export const fetchQrCodeImage = async (level: string, company_ifric_id: string): Promise<string | null> => {
  try {
    if (!level) return null;
    const response = await fetchQrCodeByLevel(level, company_ifric_id);
    if (response?.status === 200 && response.data) {
      // response.data might be ArrayBuffer or Blob
      const blob = response.data instanceof Blob
        ? response.data
        : new Blob([response.data], { type: response.headers['content-type'] || 'application/octet-stream' });
      return URL.createObjectURL(blob);
    }
  } catch (error) {
    console.log("Error fetching QR code image:", error);
  }
  return null;
};

export const createStyledQrCode = async (
  QRCodeStyling: any,
  qrData: string,
  styleOptions: QrStyleOptions & {
    logoImage?: any;
    ifric_watermark?: boolean;
    brand_accent_color?: string;
  }) => {
    try {
      let logoImage = styleOptions.logoImage;
      if (!logoImage || logoImage === '') {
        logoImage = "/industryFusion_icon-removebg-preview.png";
      } else if (typeof logoImage === 'string' && logoImage.startsWith('http') && !logoImage.includes('/api/proxy-image')) {
        logoImage = `/api/proxy-image?url=${encodeURIComponent(logoImage)}`;
      }
      
      const dotsColor = styleOptions.ifric_watermark ? 
        styleOptions.brand_accent_color || "#000000" : 
        styleOptions.dotsColor || "#000000";
      
      try {
        const qrCodeInstance = new QRCodeStyling({
          width: 300,
          height: 300,
          data: qrData,
          image: logoImage,
          dotsOptions: {
            color: dotsColor,
            type: styleOptions.style || "square"
          },
          backgroundOptions: {
            color: styleOptions.backgroundColor || "#FFFFFF"
          },
          cornersSquareOptions: {
            color: styleOptions.markerBorderColor || "#000000"
          },
          cornersDotOptions: {
            color: styleOptions.markerCenterColor || "#000000"
          },
          imageOptions: {
            crossOrigin: "anonymous",
            margin: 10,
            imageSize: 0.3
          }
        });
        
        return qrCodeInstance;
      } catch (logoError) {
        console.error("Error loading logo in QR code, falling back to no logo:", logoError);
        
        const qrCodeInstance = new QRCodeStyling({
          width: 300,
          height: 300,
          data: qrData,
          dotsOptions: {
            color: dotsColor, 
            type: styleOptions.style || "square"
          },
          backgroundOptions: {
            color: styleOptions.backgroundColor || "#FFFFFF"
          },
          cornersSquareOptions: {
            color: styleOptions.markerBorderColor || "#000000"
          },
          cornersDotOptions: {
            color: styleOptions.markerCenterColor || "#000000"
          }
        });
        
        return qrCodeInstance;
      }
    } catch (error) {
      console.error("Failed to create styled QR code:", error);
      return null;
    }
  };



export const generateStyledQrCodeBlob = async (
  QRCodeStyling: any,
  qrData: string,
  styleOptions: QrStyleOptions & { 
    logoImage?: string;
    ifric_watermark?: boolean;
    brand_accent_color?: string;
  }
): Promise<Blob | null> => {
  if (!QRCodeStyling || !qrData) return null;

  const qrCode = await createStyledQrCode(QRCodeStyling, qrData, styleOptions);
  if (!qrCode) return null;

  try {
    return await qrCode.getRawData("png");
  } catch (error) {
    console.error("Error generating QR code blob:", error);
    return null;
  }
};

export const loadQRCodeStylingLibrary = async (): Promise<any> => {
  try {
    const module = await import("qr-code-styling");
    return module.default;
  } catch (error) {
    console.error("Failed to load QR code styling library:", error);
    return null;
  }
};


export const createDefaultStyledQrCode = (QRCodeStyling: any, qrData: string) => {
  if (!QRCodeStyling || !qrData) return null;
  
  return new QRCodeStyling({
    width: 300,
    height: 300,
    type: "svg",
    data: qrData,
    image: "/industryFusion_icon-removebg-preview.png",
    dotsOptions: {
      color: "#000000",
      type: "square",
    },
    backgroundOptions: {
      color: "#FFFFFF",
    },
    cornersSquareOptions: {
      color: "#000000",
    },
    cornersDotOptions: {
      color: "#000000",
    },
    imageOptions: {
      crossOrigin: "anonymous",
      margin: 10,
    },
  });
};

export function stripIfricPrefix(qrLink: string): string {
  const prefixRegex = /^urn:ifric:[^_]+_/i;
  return qrLink.replace(prefixRegex, '');
}

export interface QRCodeViewHandle {
  saveToServer: () => Promise<void>;
  resetToOriginal: () => void;
}

