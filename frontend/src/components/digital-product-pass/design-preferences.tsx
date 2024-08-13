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
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { HexColorPicker } from "react-colorful";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import { DotType } from "qr-code-styling";

interface DesignPreferencesProps {
  link: string;
  dotsColor: string;
  backgroundColor: string;
  cardBackgroundColor: string;
  markerBorderColor: string;
  markerCenterColor: string;
  style: DotType;
  onLinkChange: (link: string) => void;
  onDotsColorChange: (color: string) => void;
  onBackgroundColorChange: (color: string) => void;
  onCardBackgroundColorChange: (color: string) => void;
  onMarkerBorderColorChange: (color: string) => void;
  onMarkerCenterColorChange: (color: string) => void;
  onStyleChange: (style: DotType) => void;
  ifricId: string | undefined;
}

const DesignPreferences: React.FC<DesignPreferencesProps> = ({
  link,
  dotsColor,
  backgroundColor,
  cardBackgroundColor,
  markerBorderColor,
  markerCenterColor,
  style,
  onLinkChange,
  onDotsColorChange,
  onBackgroundColorChange,
  onCardBackgroundColorChange,
  onMarkerBorderColorChange,
  onMarkerCenterColorChange,
  onStyleChange,
  ifricId
}) => {
  const [showColorPicker, setShowColorPicker] = useState({
    dotsColor: false,
    backgroundColor: false,
    cardBackgroundColor: false,
    markerBorderColor: false,
    markerCenterColor: false,
  });
  const styleIcons: { [key in DotType]: { icon: JSX.Element } } = {
    "rounded": { icon: <img src= '../../../qr-codes-icons/qr_code_rounded.png' alt="Rounded"  style={{ width: '200px', height: '60px' }}/> },
    "dots": { icon: <img src='../../../qr-codes-icons/qr_code_dots.png' alt="Dots"  style={{ width: '200px', height: '60px' }}/> },
    "classy": { icon: <img src='../../../qr-codes-icons/qr_code_classy.png' alt="Classy"  style={{ width: '200px', height: '60px' }}/> },
    "classy-rounded": { icon: <img src='../../../qr-codes-icons/qr_code_classy_rounded.png' alt="Classy Rounded" style={{ width: '200px', height: '60px' }}/> },
    "square": { icon: <img src='../../../qr-codes-icons/qr_code_square.png' alt="Square"  style={{ width: '200px', height: '60px' }}/> },
    "extra-rounded": { icon: <img src='../../../qr-codes-icons/qr_code_extra_rounded.png' alt="Extra Rounded"  style={{ width: '200px', height: '60px' }}/> },
  };

  const handleColorPickerToggle = (pickerType: string) => {
    setShowColorPicker((prev:any) => ({
      ...prev,
      [pickerType]: !prev[pickerType],
    }));
  };

  return (
    <div>
        <div style={{ marginBottom: "20px" }} className="p-1">
          <div style={{ display: "grid", gridTemplateColumns: "150px 1fr auto", alignItems: "center" }}>
            <label>IFRIC ID</label>
            <div style={{ display: "flex", alignItems: "center", width: "80%" }}>
              <InputText
                value={ifricId} 
                placeholder="IFRIC ID"
                style={{ flex: 1, marginRight: "50px" }}
                readOnly={!ifricId}
              />
            </div>
          </div>
        </div>
      <div style={{ marginBottom: "20px" }} className="p-2">
        <div style={{ display: "grid", gridTemplateColumns: "150px 1fr auto", alignItems: "center" }}>
          <label>QR URL</label>
          <div style={{ display: "flex", alignItems: "center", width: "92%" }}>
            <InputText
              value={link}
              onChange={(e) => onLinkChange(e.target.value)}
              placeholder="Enter Link"
              style={{ flex: 1 }}
              readOnly={!ifricId}
            />
            
            <button
           className="ml-3 pick-color-btn"
          onClick={() => handleColorPickerToggle("dotsColor")}>
          Request QR
          </button>
          </div>
        </div>
      </div>
     
      <div style={{ marginBottom: "20px" }} className="p-2">
        <div style={{ display: "grid", gridTemplateColumns: "150px 1fr auto", alignItems: "center" , width:"92%"}}>
          <label>Dots Color</label>
          {showColorPicker.dotsColor ? (
            <HexColorPicker
              color={dotsColor}
              onChange={onDotsColorChange}
            />
          ) : (
            <InputText
              type="text"
              value={dotsColor}
              onChange={(e) => onDotsColorChange(e.target.value)}
              placeholder="Enter Dots Color"
            />
          )}
          <button
           className="ml-3 pick-color-btn"
          onClick={() => handleColorPickerToggle("dotsColor")}>
           Pick Color
          </button>

        </div>
      </div>
      <div style={{ marginBottom: "20px" }} className="p-2">
        <div style={{ display: "grid", gridTemplateColumns: "150px 1fr auto", alignItems: "center", width:"92%" }}>
          <label>QR Code Background Color</label>
          {showColorPicker.backgroundColor ? (
            <HexColorPicker
              color={backgroundColor}
              onChange={onBackgroundColorChange}
            />
          ) : (
            <InputText
              type="text"
              value={backgroundColor}
              onChange={(e) => onBackgroundColorChange(e.target.value)}
              placeholder="Enter QR Code Background Color"
            />
          )}
          <button
           className="ml-3 pick-color-btn"
          onClick={() => handleColorPickerToggle("backgroundColor")}>
           Pick Color
          </button>
        </div>
      </div>
      <div style={{ marginBottom: "20px" }} className="p-2">
        <div style={{ display: "grid", gridTemplateColumns: "150px 1fr auto", alignItems: "center", width:"92%" }}>
          <label>Card Background Color</label>
          {showColorPicker.cardBackgroundColor ? (
            <HexColorPicker
              color={cardBackgroundColor}
              onChange={onCardBackgroundColorChange}
            />
          ) : (
            <InputText
              type="text"
              value={cardBackgroundColor}
              onChange={(e) => onCardBackgroundColorChange(e.target.value)}
              placeholder="Enter Card Background Color"
            />
          )}
          <button
           className="ml-3 pick-color-btn"
           onClick={() => handleColorPickerToggle("cardBackgroundColor")}>
           Pick Color
          </button>
        </div>
      </div>
      <div style={{ marginBottom: "20px" }} className="p-2">
        <div style={{ display: "grid", gridTemplateColumns: "150px 1fr auto", alignItems: "center", width:"92%" }}>
          <label>Marker Border Color</label>
          {showColorPicker.markerBorderColor ? (
            <HexColorPicker
              color={markerBorderColor}
              onChange={onMarkerBorderColorChange}
            />
          ) : (
            <InputText
              type="text"
              value={markerBorderColor}
              onChange={(e) => onMarkerBorderColorChange(e.target.value)}
              placeholder="Enter Marker Border Color"
            />
          )}
          <button
           className="ml-3 pick-color-btn"
           onClick={() => handleColorPickerToggle("markerBorderColor")}>
           Pick Color
          </button>
        </div>
      </div>
      <div style={{ marginBottom: "20px" }} className="p-2">
        <div style={{ display: "grid", gridTemplateColumns: "150px 1fr auto", alignItems: "center" , width:"92%"}}>
          <label>Marker Center Color</label>
          {showColorPicker.markerCenterColor ? (
            <HexColorPicker
              color={markerCenterColor}
              onChange={onMarkerCenterColorChange}
            />
          ) : (
            <InputText
              type="text"
              value={markerCenterColor}
              onChange={(e) => onMarkerCenterColorChange(e.target.value)}
              placeholder="Enter Marker Center Color"
            />
          )}
          <button
           className="ml-3 pick-color-btn"
           onClick={() => handleColorPickerToggle("markerCenterColor")}>
           Pick Color
          </button>
        </div>
      </div>
      <div style={{ marginBottom: "20px" }}>
        <h4>Style Icons</h4>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-around",
          }}
        >
          {Object.keys(styleIcons).map((key) => (
            <div
              key={key}
              onClick={() => onStyleChange(key as DotType)}
              style={{
                cursor: "pointer",
                padding: "10px",
                margin: "10px",
                border: style === key ? "1px solid #000" : "1px solid #ccc",
                boxShadow: style === key ? "0px 0px 10px rgba(0, 0, 0, 0.5)" : "none",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "100px",
                textAlign: "center",
                borderRadius:"10px",
                fontFamily: "League Spartan",
              }}
            >
              <div style={{ fontSize: "24px" }}>{styleIcons[key as DotType].icon}</div>
              <div style={{ marginTop: "5px" }}>{key}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DesignPreferences;
