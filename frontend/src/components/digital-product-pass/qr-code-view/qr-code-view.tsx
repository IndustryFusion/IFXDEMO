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

import React, { useRef, useState, useEffect } from 'react';
import { Button } from 'primereact/button';
import { Toast } from 'primereact/toast';
import { showToast } from '@/utility/toast';
import { readQRCodeFromImage } from '@/utility/qrCodes'; 
import 'primereact/resources/themes/saga-blue/theme.css'; 
import dynamic from 'next/dynamic';
import "../../../styles/create-form.css";
import { fetchQrCodeById, updateQrCodeById } from '@/utility/asset';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

interface QRCodeViewProps {
  assetId?: string;
  dotsColor: string;
  backgroundColor: string;
  markerBorderColor: string;
  markerCenterColor: string;
  style: any;
  onQrUrlChange: (url: string) => void; 
  isModified: boolean;
  modifiedQRCode: string | null;
  onModifyQRCode: (modifiedQRCode: string) => void;
  onResetToOriginal: () => void;
  QRCodeStyling: any;
}

const QRCodeView: React.FC<QRCodeViewProps> = ({
  assetId,
  dotsColor,
  backgroundColor,
  markerBorderColor,
  markerCenterColor,
  style,
  onQrUrlChange, 
  isModified,
  modifiedQRCode,
  onModifyQRCode,
  onResetToOriginal,
  QRCodeStyling
}) => {
  const [originalQRCode, setOriginalQRCode] = useState<string | null>(null);
  const qrCodeRef = useRef<HTMLDivElement>(null);
  const toast = useRef<Toast>(null);
  const [qrCodeContent, setQrCodeContent] = useState<string | null>(null);
  const [localIsModified, setLocalIsModified] = useState(isModified);

  useEffect(() => {
    if (assetId) {
      fetchQRCode();
    }
  }, [assetId]);

  useEffect(() => {
    if (QRCodeStyling && qrCodeContent) {
      updateQRCode();
    }
  }, [dotsColor, backgroundColor, markerBorderColor, markerCenterColor, style, QRCodeStyling, qrCodeContent]);

  const fetchQRCode = async () => {
    if (!assetId) return;
    try {
      const response = await fetchQrCodeById(assetId);
      const imageUrl = URL.createObjectURL(response?.data);
      setOriginalQRCode(imageUrl);
      processQRCodeFromBlob(response?.data);
    } catch (error) {
      console.error('Failed to fetch QR code:', error);
    }
  };

  const processQRCodeFromBlob = async (blob: Blob) => {
    const content = await readQRCodeFromImage(blob);
    if (content && content !== qrCodeContent) {
      setQrCodeContent(content);
      onQrUrlChange(content);
    }
    else{
      onQrUrlChange(`https://dev-passport.ifric.org/${assetId}`)
    }
  };

  const updateQRCode = () => {
    if (qrCodeRef.current && QRCodeStyling && qrCodeContent) {
      const qrCode = new QRCodeStyling({
        width: 200,
        height: 200,
        type: 'svg',
        data: qrCodeContent,
        image: '/industryFusion_icon-removebg-preview.png',
        dotsOptions: { color: dotsColor, type: style },
        backgroundOptions: { color: backgroundColor },
        cornersSquareOptions: { color: markerBorderColor },
        cornersDotOptions: { color: markerCenterColor },
        imageOptions: {
          crossOrigin: "anonymous",
          margin: 10
        }
      });
      qrCodeRef.current.innerHTML = '';
      qrCode.append(qrCodeRef.current);
      qrCode.getRawData('png').then((blob: Blob) => {
        const modifiedQRCodeUrl = URL.createObjectURL(blob);
        onModifyQRCode(modifiedQRCodeUrl);
      });
    }
  };
  
  const handleModifyClick = () => {
    updateQRCode();
    setLocalIsModified(true);
  };
  
  const handleResetClick = () => {
    setLocalIsModified(false);
    onResetToOriginal();
  };

  const handleDownload = () => {
    if (QRCodeStyling && qrCodeContent) {
      const qrCode = new QRCodeStyling({
        width: 200,
        height: 200,
        type: 'svg',
        data: qrCodeContent,
        image: '/industryFusion_icon-removebg-preview.png',
        dotsOptions: { color: isModified ? dotsColor : 'black', type: isModified ? style : 'rounded' },
        backgroundOptions: { color: isModified ? backgroundColor : 'white' },
        cornersSquareOptions: { color: isModified ? markerBorderColor : 'black' },
        cornersDotOptions: { color: isModified ? markerCenterColor : 'black' },
        imageOptions: {
          crossOrigin: "anonymous",
          margin: 10
        }
      });
      qrCode.download({ name: `QRCode_${assetId}`, extension: 'png' });
    }
    else {
    window.location.href = `${BACKEND_API_URL}/file/${assetId}`;
  }
  };

  const handleSaveToServer = async () => {
    if (!modifiedQRCode || !assetId) {
      showToast(
        toast,
        "error",
        "Error",
        "No modified QR code or asset ID available for saving."
      );
      return;
    }
    if (isModified && modifiedQRCode) {
      try {
        const response = await fetch(modifiedQRCode);
        const blob = await response.blob();
        const formData = new FormData();
        formData.append('file', blob, `QRCode_${assetId}.png`);
        await updateQrCodeById(assetId, formData);
        showToast(toast, 'success', 'Success', 'QR code saved to server successfully!');
      } catch (error) {
        console.error('Failed to save QR code to server:', error);
        showToast(toast, 'error', 'Error', 'Failed to save QR code to server.');
      }
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <Toast ref={toast} />
      {!localIsModified && originalQRCode && (
        <img src={originalQRCode} alt="Original QR Code" style={{ width: 200, height: 200, marginBottom: '15px' }} />
      )}
      {localIsModified && modifiedQRCode && (
        <img src={modifiedQRCode} alt="Modified QR Code" style={{ width: 200, height: 200, marginBottom: '15px' }} />
      )}
      <div ref={qrCodeRef} style={{ marginBottom: '15px', display: 'none' }}></div>
      <br />
      <Button onClick={handleDownload} className=" mr-2" style={{backgroundColor:"#2b2b2b", border:"none"}}>Download QR Code</Button>
      {localIsModified ? (
        <Button onClick={handleResetClick} className="p-button-primary">Reset to Original</Button>
      ) : (
        <Button onClick={handleModifyClick} className="p-button-primary">Click To See Modified QR</Button>
      )}
      {localIsModified }
      <Button
        onClick={handleSaveToServer}
        className="p-button-success ml-3"
        disabled={!localIsModified}
        style={{ marginTop: '15px' }}
      >
        Save QR to Server
      </Button>
    </div>
  );

};

export default dynamic(() => Promise.resolve(QRCodeView), { ssr: false });
