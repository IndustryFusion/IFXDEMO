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

import React, { useEffect, useRef, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Property } from '../../interfaces/assetTypes';
import moment from 'moment';
import { Button } from 'primereact/button';
import { Image } from 'primereact/image';
import { handleChange, handleFocus, handleBlur, handleUpload } from "../../utility/form-util";
import { Toast } from 'primereact/toast';
import "@/styles/render-field/render-field.css";

interface RenderFieldProps {
  fieldKey: string;
  property: Property;
  formData: Record<string, any>;
  setFormData: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  focusedFields: Record<string, boolean>;
  setFocusedFields: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  fileUploadKey: number;
  setFileLoading: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  fileLoading: Record<string, boolean>;
  API_URL: string;
  toast: React.RefObject<Toast>;
  schema: any;
  assetCategory?: string;
 action?: string;
}

const RenderField: React.FC<RenderFieldProps> = ({
  fieldKey,
  property,
  formData,
  setFormData,
  focusedFields,
  setFocusedFields,
  fileUploadKey,
  setFileLoading,
  fileLoading,
  API_URL,
  toast,
  schema,
  assetCategory,
  action
}) => {
  const value = formData[fieldKey];

  const [dragOver, setDragOver] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [inputWidth, setInputWidth] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const [tempValue, setTempValue] = useState<string>('');
  const [showNumberControls, setShowNumberControls] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const numberInputRef = useRef<HTMLDivElement>(null);
  const unitRef = useRef<HTMLSpanElement>(null);

  const isProductField = fieldKey === 'product_image' || fieldKey === 'product_icon';
  const isLogoField = fieldKey === 'logo_manufacturer';

  const calculateUnitPosition = () => {
    if (numberInputRef.current) {
      const input = numberInputRef.current.querySelector('input');
      if (input) {
        const valueLength = input.value.length || 1;
        const charWidth = 10;
        const basePadding = 16;
        setInputWidth(Math.max(valueLength * charWidth + basePadding, 30));
      }
    }
  };

  useEffect(() => {
    calculateUnitPosition();
  }, [value]);

  useEffect(() => {
    window.addEventListener('resize', calculateUnitPosition);
    return () => window.removeEventListener('resize', calculateUnitPosition);
  }, []);

  const handleNumberFocus = () => {
    setIsFocused(true);
    setShowNumberControls(true);
    if (value !== null && value !== undefined) {
      setTempValue(value.toString());
    }
    handleFocus(fieldKey, setFocusedFields);
  };

  const handleNumberBlur = (e: React.FocusEvent) => {
    const relatedTarget = e.relatedTarget as HTMLElement;
    if (relatedTarget?.classList.contains('number-control-button')) {
      return;
    }

    setIsFocused(false);
    setShowNumberControls(false);
    handleBlur(fieldKey, setFocusedFields);
    
    if (tempValue !== '') {
      const numValue = parseFloat(tempValue);
      if (!isNaN(numValue)) {
        const formattedValue = numValue.toFixed(1);
        handleChange(fieldKey, formattedValue, setFormData, formData, schema);
      }
    }
  };

  const handleNumberChange = (e: any) => {
    const newValue = e.value || 0.0; 
    setTempValue(newValue.toString());
    handleChange(fieldKey, newValue, setFormData, formData, schema);
    setTimeout(calculateUnitPosition, 0);
  };

  const handleCancelNumber = () => {
    setTempValue('');
    handleChange(fieldKey, null, setFormData, formData, schema);
    setShowNumberControls(false);
    setIsFocused(false);
  };

  const handleConfirmNumber = () => {
    if (tempValue !== '') {
      const numValue = parseFloat(tempValue);
      if (!isNaN(numValue)) {
        const formattedValue = numValue.toFixed(1);
        handleChange(fieldKey, formattedValue, setFormData, formData, schema);
      }
    }
    setShowNumberControls(false);
    setIsFocused(false);
  };

  const handleFileSelect = (file: File | undefined) => {
    if (!file) return;

    if (file.type === 'application/pdf') {
      setPdfFileName(file.name);
    } else if (file.type.startsWith('image/')) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
    handleUpload(file, fieldKey, setFileLoading, setFormData, formData, API_URL, toast);
  };

  const handleChangeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  const handleDeletePdf = () => {
    setPdfFileName(null);
    handleChange(fieldKey, null, setFormData, formData, schema);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDeleteImage = () => {
    setImagePreview(null);
    setFileName(null);
    handleChange(fieldKey, null, setFormData, formData, schema);
  };

  const renderNumberOrYear = () => {
    if (fieldKey === 'manufacturing_year') {
    const currentYear = new Date().getFullYear();
    const minDate = new Date(currentYear - 100, 0, 1);
    const maxDate = new Date(currentYear, 11, 31);

    return (
      <div className="custom_input_wrapper">
        <Calendar
          id={fieldKey}
          value={value ? new Date(value) : null}
          onChange={(e) => {
            if (e.value) {
              handleChange(fieldKey, e.value.toISOString().split('T')[0], setFormData, formData, schema);
            } else {
              handleChange(fieldKey, null, setFormData, formData, schema);
            }
          }}
          dateFormat="dd/mm/yy"
          placeholder="Choose a date"
          className="custom-calendar-wrapper custom-calendar"
          panelClassName="custom-calendar-panel"
          minDate={minDate}
          maxDate={maxDate}
          showIcon
        />
      </div>
    );
  }

  return (
    <div className="custom-number-wrapper" ref={numberInputRef}>
      <div className="custom-number-input-container">
        <InputNumber
          id={fieldKey}
          value={value !== null && value !== undefined ? parseFloat(value) : 0.0}
          onChange={handleNumberChange}
          onFocus={handleNumberFocus}
          onBlur={handleNumberBlur}
          className={`custom-input-number ${value ? 'has-value' : ''}`}
          readOnly={property.readOnly}
          useGrouping={false}
          minFractionDigits={isFocused ? 0 : 1}
          maxFractionDigits={isFocused ? 20 : 1}
          allowEmpty
        />
        {showNumberControls && (
          <div className="number-control-buttons">
            <button
              className="number-control-button cancel-button"
              onClick={handleCancelNumber}
              tabIndex={0}
            >
              <Image
                src="/render-form/close_icon.svg"
                width={16}
                height={16}
                alt="cancel"
              />
            </button>
            <button
              className="number-control-button confirm-button"
              onClick={handleConfirmNumber}
              tabIndex={0}
            >
              <Image
                src="/render-form/save_icon.svg"
                width={16}
                height={16}
                alt="confirm"
              />
            </button>
          </div>
        )}
        {property.unit && (
          <span
            ref={unitRef}
            className={`custom-unit-inside ${value ? 'has-value' : ''}`}
            style={{
              left: `${inputWidth}px`
            }}
          >
            {property.unit}
          </span>
        )}
      </div>
    </div>
  );
};

 return (
    <div className={`custom-form-field ${property.contentMediaType?.startsWith("image/") && !isLogoField ? "image-field" : ""}`}>
      {property.contentMediaType?.startsWith("image/") && !isLogoField ? (
        <div className="image-field-wrapper">
          <label className="custom-field-label-above" htmlFor={fieldKey}>
            {property.title}
          </label>
          <div className="custom-image-container">
            <div
              className={`custom-image-upload`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={property.contentMediaType}
                onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                className="custom-hidden"
              />
              {imagePreview ? (
                <div className="custom-image-preview-wrapper">
                  <img src={imagePreview} alt="Preview" className="custom-image-preview" />
                </div>
              ) : (
                <img src="/render-form/camera-01.svg" alt="Upload" className="custom-icon-camera" />
              )}
            </div>
            {imagePreview && (
              <div className="custom-image-actions">
                <Button
                  label="Change"
                  className="custom-button custom-button-change"
                  onClick={handleChangeClick}
                />
                <Button
                  label="Delete"
                  className="custom-button custom-button-delete"
                  onClick={handleDeleteImage}
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="custom-field-row">
          <label className="custom-field-label" htmlFor={fieldKey}>
            {property.title}
            {property.unit && property.type !== "number" && (
              <span className="custom-unit">({property.unit})</span>
            )}
          </label>

          <div className="custom-field-input">
            {property.contentMediaType?.startsWith("image/") ? (
              <div className="file_uploader_small">
                <div className="uploaded_files_wrapper">
                  {(imagePreview || fileName) && (
                    <div className="uploaded_file_chip">
                      <div>{fileName || 'Uploaded Image'}</div>
                      <Image
                        src="/render-form/close_icon.svg"
                        width={16}
                        height={16}
                        alt="cancel_icon"
                        onClick={handleDeleteImage}
                      />
                    </div>
                  )}
                  <div
                    className="upload_button"
                    onClick={() => fileInputRef.current?.click()}
                    tabIndex={0}
                  >
                    <Image
                      src="/render-form/add_icon.svg"
                      width={16}
                      height={16}
                      alt="upload_icon"
                    />
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={property.contentMediaType}
                  onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                  style={{ display: 'none' }}
                />
              </div>
            ) : property.type === "string" && !property.enum ? (
              <div className="custom_dropdown_wrapper">
                <InputText
                  id={fieldKey}
                  value={value || ""}
                  onChange={(e) => handleChange(fieldKey, e.target.value, setFormData, formData, schema)}
                  className="custom-input-full"
                  onFocus={() => handleFocus(fieldKey, setFocusedFields)}
                  onBlur={() => handleBlur(fieldKey, setFocusedFields)}
                  readOnly={property.readOnly}
                  tooltip={property.description}
                  placeholder='- -'
                />
              </div>
            ) : property.type === "number" ? (
              renderNumberOrYear()
            ) : property.type === "date" ? (
              <Calendar
                id={fieldKey}
                value={value ? new Date(value) : null}
                onChange={(e) => handleChange(fieldKey, e.value, setFormData, formData, schema)}
                className="custom-input-full"
                showIcon={false}
                tooltip={property.description}
              />
            ) : property.enum ? (
              <div className="custom_dropdown_wrapper">
                <Dropdown
                  id={fieldKey}
                  value={value}
                  options={property.enum}
                  onChange={(e) => handleChange(fieldKey, e.value, setFormData, formData, schema)}
                  className="custom_dropdown"
                  panelClassName="custom_dropdown_panel"
                />
                <Image src="/render-form/dropdown_bi_arrow.svg" height={24} width={16} alt="dropdown_icon" />
              </div>
            ) : property.contentMediaType === "application/pdf" ? (
              <div className="file_uploader_small">
                <div className="uploaded_files_wrapper">
                  {pdfFileName && (
                    <div className="uploaded_file_chip">
                      <div>{pdfFileName}</div>
                      <Image
                        src="/render-form/close_icon.svg"
                        width={16}
                        height={16}
                        alt="cancel_icon"
                        onClick={handleDeletePdf}
                      />
                    </div>
                  )}
                  <div
                    className="upload_button"
                    onClick={() => fileInputRef.current?.click()}
                    tabIndex={0}
                  >
                    <Image
                      src="/render-form/add_icon.svg"
                      width={16}
                      height={16}
                      alt="upload_icon"
                    />
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  style={{ display: 'none' }}
                />
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};

export default RenderField;
