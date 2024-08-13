// 
// Copyright (c) 2024 IB Systems GmbH 
// 
// Licensed under the Apache License, Version 2.0 (the "License"); 
// you may not use this file except in compliance with the License. 
// You may obtain a copy of the License at 
// 
//   http://www.apache.org/licenses/LICENSE-2.0 
// 
// Unless required by applicable law or agreed to in writing, software 
// distributed under the License is distributed on an "AS IS" BASIS, 
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. 
// See the License for the specific language governing permissions and 
// limitations under the License. 
// 

import React, { useRef, useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { DotType } from 'qr-code-styling';
import { useTranslation } from "next-i18next";
interface PassViewCardProps {
  link: string;
  dotsColor: string;
  backgroundColor: string;
  markerBorderColor: string;
  markerCenterColor: string;
  style: DotType;
  cardBackgroundColor: string;
  imageSrc: string;
  assetId: string;
  isModified: boolean;
  originalQRCode: string | null;
  QRCodeStyling: any;
}

const PassViewCard: React.FC<PassViewCardProps> = ({
  link,
  dotsColor,
  backgroundColor,
  markerBorderColor,
  markerCenterColor,
  style,
  cardBackgroundColor,
  imageSrc,
  assetId,
  isModified,
  originalQRCode,
  QRCodeStyling
}) => {
  const { t } = useTranslation();
  const cardRef = useRef<HTMLDivElement>(null);
  const qrCodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && qrCodeRef.current && QRCodeStyling) {
      const qrCode = new QRCodeStyling({
        width: 200,
        height: 200,
        type: 'svg',
        data: link,
        image: '/industryFusion_icon-removebg-preview.png',
        dotsOptions: { 
          color: isModified ? dotsColor : 'black', 
          type: isModified ? style : 'square' 
        },
        backgroundOptions: { 
          color: isModified ? backgroundColor : 'white' 
        },
        cornersSquareOptions: { 
          color: isModified ? markerBorderColor : 'black' 
        },
        cornersDotOptions: { 
          color: isModified ? markerCenterColor : 'black' 
        },
        imageOptions: {
          crossOrigin: "anonymous",
          margin: 10
        }
      });
      
      qrCodeRef.current.innerHTML = '';
      qrCode.append(qrCodeRef.current);
    }
  }, [QRCodeStyling, link, dotsColor, backgroundColor, markerBorderColor, markerCenterColor, style, isModified]);

  const handleDownload = () => {
    if (cardRef.current) {
      import('html-to-image').then(({ toPng }) => {
        toPng(cardRef.current as HTMLElement).then((dataUrl) => {
          const link = document.createElement('a');
          link.href = dataUrl;
          link.download = 'mobile_pass.png';
          link.click();
        }).catch((error) => {
          console.error('Failed to download image:', error);
        });
      });
    }
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <div ref={cardRef} style={{ position: 'relative', display: 'inline-block', width: '100%', maxWidth: '400px' }}>
        <img
          src={imageSrc}
          style={{ width: '100%', backgroundColor: cardBackgroundColor }}
          alt="Mobile Pass"
        />
        {isModified ? (
          <div
            ref={qrCodeRef}
            style={{
              position: 'absolute',
              top: '50%', 
              left: '45%',
              transform: 'translate(-60%, -60%)',
              width: '30%', 
              height: '30%', 
            }}
          ></div>
        ) : (
          <img
            src={originalQRCode || ''}
            alt="Original QR Code"
            style={{
              position: 'absolute',
              top: '50%', 
              left: '55%',
              transform: 'translate(-60%, -60%)',
              width: '45%', 
              height: '30%', 
            }}
          />
        )}
      </div>
      <div>
        <Button onClick={handleDownload} style={{ marginTop: '10px' }}>
          {t('button:downloadMobilePass')}
        </Button>
      </div>
    </div>
  );
};

export default PassViewCard;