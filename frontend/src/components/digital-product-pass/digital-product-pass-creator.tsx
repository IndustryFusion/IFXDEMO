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


import React, { useState, useEffect } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import Footer from "../footer";
import { Card } from "primereact/card";
import { DotType } from "qr-code-styling";
import DesignPreferences from "./design-preferences";
import { Panel } from "primereact/panel";
import EClassFields from "./eclass-fields";
import GeneralFields from "./general-fields";
import QRCodeView from "./qr-code-view/qr-code-view";
import MobilePassView from "./qr-code-view/pass-view-card";
import StickerView from "./qr-code-view/pass-view-sticker";
import DesktopView from "./qr-code-view/pass-view-mobile";
import { getAssetById } from "@/utility/asset";
import axios from 'axios';
import "../../styles/digital-pass-generator.css";
import "../../styles/edit-asset.css";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;

interface QrCodeCreatorProps {
  responseId: string | null;
}

const QrCodeCreator: React.FC<QrCodeCreatorProps> = ({ responseId }) => {
  const [link, setLink] = useState<string>("");
  const [dotsColor, setDotsColor] = useState<string>("black");
  const [backgroundColor, setBackgroundColor] = useState<string>("white");
  const [cardBackgroundColor, setCardBackgroundColor] = useState<string>("#bebdbd");
  const [markerBorderColor, setMarkerBorderColor] = useState<string>("black");
  const [markerCenterColor, setMarkerCenterColor] = useState<string>("black");
  const [style, setStyle] = useState<DotType>("dots");
  const [productName, setProductName] = useState<string>("");
  const [ifricId, setIfricId] = useState<string>("");
  const [originalQRCode, setOriginalQRCode] = useState<string | null>(null);
  const [qrLink, setQrLink] = useState<string>("");
  const [isModified, setIsModified] = useState(false);
  const [modifiedQRCode, setModifiedQRCode] = useState<string | null>(null);
  const [QRCodeStyling, setQRCodeStyling] = useState<any>(null);

  useEffect(() => {
    import('qr-code-styling').then((module) => {
      setQRCodeStyling(() => module.default);
    });
  }, []);

  useEffect(() => {
    if (responseId) {
      fetchAssetDetails(responseId);
      fetchOriginalQRCode(responseId);
    }
  }, [responseId]);

useEffect(() => {
  if (QRCodeStyling) {
    updateModifiedQRCode();
  }
}, [dotsColor, backgroundColor, markerBorderColor, markerCenterColor, style, QRCodeStyling]);

 const updateModifiedQRCode = () => {
  if (qrLink && QRCodeStyling) {
    const qrCode = new QRCodeStyling({
      width: 200,
      height: 200,
      type: 'svg',
      data: qrLink,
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
    qrCode.getRawData('png').then((blob: Blob) => {
      const modifiedQRCodeUrl = URL.createObjectURL(blob);
      setModifiedQRCode(modifiedQRCodeUrl);
      setIsModified(true); 
    });
  }
};

  const handleResetToOriginal = () => {
    setIsModified(false);
    setModifiedQRCode(null);
  };

  const fetchOriginalQRCode = async (assetId: string) => {
    try {
      const response = await axios.get(`${BACKEND_API_URL}/file/${assetId}`, {
        responseType: 'blob'
      });
      const imageUrl = URL.createObjectURL(response.data);
      setOriginalQRCode(imageUrl);
    } catch (error) {
      console.error('Failed to fetch original QR code:', error);
    }
  };

  const handleQrUrlChange = (url: string) => {
    setQrLink(url);
    updateModifiedQRCode();
  };

  const fetchAssetDetails = async (assetId: string) => {
    try {
      const asset = await getAssetById(assetId);
      if (asset) {
        setProductName(asset.product_name || ""); 
        setIfricId(asset.id || "");
        
        if (!asset.id) {
          setQrLink(""); 
        }
      }
    } catch (error) {
      console.error("Error fetching product name:", error);
    }
  };

  return (
    <div style={{width:"100%"}}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start"}} className="design-preferences-container">
        <Card style={{ flex: 1,  width:"90%"}} className="mr-3  ml-3">
          {productName && (
            <h3 className=" mt-0 mb-4 ml-2 qr-heading">
             {productName}
            </h3>
          )}
          <Panel header="Design Preferences" toggleable className="mb-3 " style={{ maxHeight: "50vh", overflowY: "auto", overflowX:"hidden" }}>
            <DesignPreferences
              link={qrLink}
              dotsColor={dotsColor}
              backgroundColor={backgroundColor}
              cardBackgroundColor={cardBackgroundColor}
              markerBorderColor={markerBorderColor}
              markerCenterColor={markerCenterColor}
              style={style}
              onLinkChange={handleQrUrlChange}
              onDotsColorChange={setDotsColor}
              onBackgroundColorChange={setBackgroundColor}
              onCardBackgroundColorChange={setCardBackgroundColor}
              onMarkerBorderColorChange={setMarkerBorderColor}
              onMarkerCenterColorChange={setMarkerCenterColor}
              onStyleChange={setStyle}
              ifricId={ifricId || ""}
            />
          </Panel>
          <Panel header="EClass Fields" toggleable className="mb-3"  style={{ maxHeight: "50vh", overflowY: "auto", overflowX:"hidden" }}>
            <EClassFields />
          </Panel>
          <Panel header="General Fields" toggleable className="mb-5" style={{ maxHeight: "50vh", overflowY: "auto", overflowX:"hidden" }}>
            <GeneralFields />
          </Panel>
        </Card>
        <Card style={{ flex: 1, textAlign: "center", padding: "20px", width:"95%"}} className="mr-3">
          <TabView>
            <TabPanel header="QR Codes">
              <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                <div>
                 <h4>{isModified ? "QR Code has Modified" : "Original QR Code"}</h4>
                  {responseId ? (
                    <QRCodeView 
                      assetId={responseId}
                      dotsColor={dotsColor}
                      backgroundColor={backgroundColor}
                      markerBorderColor={markerBorderColor}
                      markerCenterColor={markerCenterColor}
                      style={style}
                      onQrUrlChange={handleQrUrlChange}
                      isModified={isModified}
                      modifiedQRCode={modifiedQRCode}
                      onModifyQRCode={updateModifiedQRCode}
                      onResetToOriginal={() => setIsModified(false)}
                      QRCodeStyling={QRCodeStyling}
                    />
                  ) : (
                    <QRCodeView 
                      dotsColor={dotsColor}
                      backgroundColor={backgroundColor}
                      markerBorderColor={markerBorderColor}
                      markerCenterColor={markerCenterColor}
                      style={style}
                      onQrUrlChange={handleQrUrlChange}
                      isModified={isModified}
                      modifiedQRCode={modifiedQRCode}
                      onModifyQRCode={updateModifiedQRCode}
                      onResetToOriginal={() => setIsModified(false)}
                      QRCodeStyling={QRCodeStyling}
                    />
                  )}
                </div>
              </div>
            </TabPanel>
            <TabPanel header="Digital Pass(Card)">
              <MobilePassView
                link={qrLink}
                dotsColor={dotsColor}
                backgroundColor={backgroundColor}
                markerBorderColor={markerBorderColor}
                markerCenterColor={markerCenterColor}
                style={style}
                cardBackgroundColor={cardBackgroundColor}
                imageSrc="/DPP_card1.png"
                assetId={responseId || ""}
                isModified={isModified}
                originalQRCode={originalQRCode}
                QRCodeStyling={QRCodeStyling}
              />
            </TabPanel>
            <TabPanel header="Digital Pass (Sticker)">
              <StickerView />
            </TabPanel>
            <TabPanel header="Digital Pass(Mobile)">
              <DesktopView />
            </TabPanel>
          </TabView>
        </Card>
      </div>
      <Footer />
    </div>
  );
};

export default QrCodeCreator;