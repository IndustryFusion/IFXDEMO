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
    const blob = await qrCode.getRawData("jpeg"); 
    return blob;
  } catch (error) {
    console.error("Failed to generate QR code blob", error);
    return null;
  }
};
