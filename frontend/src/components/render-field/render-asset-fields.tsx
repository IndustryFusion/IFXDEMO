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
import { handleChange, handleFocus, handleBlur, handleUpload,getDisplayValue, getFileByNameUtil } from "../../utility/form-util";
import { Toast } from 'primereact/toast';
import { Button } from 'primereact/button';
import { Image } from 'primereact/image';
import { MultiSelect } from 'primereact/multiselect';
import { Chips } from 'primereact/chips';
import "@/styles/render-field/render-field.css";
import TranslationDialog from './translation-dialog';
import { Tooltip } from 'primereact/tooltip';
import axios from "axios";
import RenderQuantityField from './render-quantity-field';
import { useRouter } from "next/router";
import dynamic from 'next/dynamic';
const QuillEditor = dynamic(() => import('./quil-editor'), { ssr: false });
import { InputTextarea } from 'primereact/inputtextarea';
import { sanitizePlainText,sanitizeHtml } from "@/utility/form-util";
import { useTranslation } from 'next-i18next';
import { Checkbox } from 'primereact/checkbox';
import InfoElement from '../form-fields/info';

interface RenderFieldProps {
  fieldKey: string;
  property: Property;
  formData: Record<string, any>;
  setFormData: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  focusedFields : Record<string, boolean>;
  setFocusedFields : React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  fileUploadKey : number;
  setFileLoading : React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  fileLoading : Record<string, boolean>;
  API_URL: string;
  toast: React.RefObject<Toast>;
  schema: any;
  assetCategory?: string;
  action?: string;
  onEdit?: (key: string) => void;
  onDelete?: (key: string) => void;
}

interface UploadedFile {
  name: string;
  url: string;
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
  action, onEdit, onDelete
}) => {
  if (!property) return null;
  const value = formData[fieldKey] || "";
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [inputWidth, setInputWidth] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const [tempValue, setTempValue] = useState<string>('');
  const [showNumberControls, setShowNumberControls] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const numberInputRef = useRef<HTMLDivElement>(null);
  const unitRef = useRef<HTMLSpanElement>(null);
  const isLogoField = fieldKey === 'logo_manufacturer' || fieldKey === 'brand_image';
  const isProductImage = fieldKey === 'https://industry-fusion.org/base/v0.1/product_image' ||  fieldKey === 'product_image';
  const isMultiAdd = ( property?.type === 'array') && Array.isArray(property?.enum) && property.enum.length === 0;
  const isMultiPdfUpload =  property?.type === 'object'  && Array.isArray(property?.enum) && property.enum.length === 0;
  const [showTranslationDialog, setShowTranslationDialog] = useState(false);
  const isRequiredField = (key: string) => {return key === 'product_name' || key === 'asset_serial_number'};
  const displayValue = getDisplayValue(value); 
  const router = useRouter();
  const currentPath = router.pathname;
  const { t } = useTranslation(["overview", "asset"]);
  const [unit, setUnit] = useState("");

  const disableChildComponents =
  router.asPath.includes('/asset/create/create-asset') ||
  router.asPath.includes('/asset/edit/') ||
  router.asPath.includes('/asset/create/create-batch-assets');

 useEffect(() => {
    calculateUnitPosition();
    if (property?.contentMediaType === "application/pdf" && value && typeof value === 'string' && value !== 'NULL') {
      setPdfFileName(value.split('/').pop());
    }
    if (!value || value === 'NULL') {
      setImagePreview(null);
      setFileName(null);
      setPdfFileName(null);
      setUploadedFiles([]);
    } else if ((isProductImage || property?.contentMediaType?.startsWith("image/")) && typeof value === 'string') {
      setImagePreview(value);
      setFileName(value.split('/').pop());
    } else if (property?.contentMediaType === "application/pdf" && typeof value === 'string') {
      setPdfFileName(value.split('/').pop());
    } else if (isMultiPdfUpload && Array.isArray(value)) {
      const existingFiles = value.map((url, index) => ({
        name: url.split('/').pop() || `File ${index + 1}`,
        url: url
      }));
      setUploadedFiles(existingFiles);
    }
  }, [value, isProductImage, property?.contentMediaType, isMultiPdfUpload]);  
  const RenderNonEnumBooleanField = () => {
    const normalizeEclassKey = (key: string) => {
      if (key.startsWith('eclass#')) {
        return `eclass:${key.split('eclass#')[1]}`;
      }
      if (key.startsWith('eclass:')) {
        return key;
      }
      return key;
    };
    const checkedValue =value !== undefined ? value : property.boolean?.value ?? false;
    const normalizedKey = normalizeEclassKey(fieldKey);
    const desc = formData[`${fieldKey}_description`] ?? property.description ?? '';
    return (
      <div className='flex align-items-center gap-2'>
        <Checkbox className='global-input-checkbox'  checked={checkedValue} inputId={property?.title} onChange={(e) => handleChange(normalizedKey, e.checked, setFormData, formData, schema)} />
        {desc && (
        <label
          htmlFor={fieldKey}
          style={{ fontSize: 16, color: 'var(--black)' }}
        >
          {desc}
        </label>
      )}
      </div>
    )
  }
  const normalizeEclassKey = (key: string) => {
    if (key.startsWith('eclass#') || key.startsWith('eclass:')) {
      return `eclass:${key.split(/eclass[:#]/)[1]}`;
      
    }
    return key;
  };

  useEffect(() => {
    // Load file preview when component mounts or value changes
    const loadFilePreview = async () => {
      if (value && typeof value === 'string' && value !== 'NULL') {
        const fileName = value.split('/').pop();
        if (fileName && (isProductImage || property?.contentMediaType?.startsWith("image/"))) {
          const result = await getFileByNameUtil(fileName, { API_URL, toast });
          if (result.success && result.data) {
            setImagePreview(result.data);
          }
        }
      }
    };

    loadFilePreview();
  }, [value, isProductImage, property?.contentMediaType]);

  const renderBooleanField = () => {
    const normalizedKey = normalizeEclassKey(fieldKey);
    const options = property.enum?.map((value: string) => ({
      label: value,
      value: value,
      template: (option: any) => (
        <div className="dropdown-item-container">
          <input
            type="radio"
            checked={formData[fieldKey] === option.value}
            onChange={() => {}} 
            className="dropdown-radio-input"
          />
          <span className="dropdown-item-label">{option.label}</span>
        </div>
      )
    }));

    return (
      <Dropdown
        value={formData[fieldKey]}
        options={options}
        filter
        disabled={
          ((formData.batch_type === "Batch with Group" ||
           formData.batch_type === "Batch with Serial Number" ||
           formData.batch_type === "Batch without Serial Number")
           && fieldKey === "batch_type") ||
           property.model && 
          (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))}
          onChange={(e) => 
          handleChange(
            normalizedKey,
            e.value,
            setFormData,
            formData,
            schema
          )
        }
        itemTemplate={(option) => option.template(option)}
        valueTemplate={(option) => (
          <span>{(option?.label || (property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")) ? "--" : t("asset:selectOption")))}</span>
        )}
        className="boolean-dropdown ifx-dropdown-with-icon"

        placeholder={(property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")))? "--" : t("asset:selectOption")}


    
      // tooltip={property.description}

      />
    );
  };

  const renderStringInput = () => {
    const normalizedKey = normalizeEclassKey(fieldKey);
    const isTextArea = property.format === "textarea" && property.maxLength === 200;
    const isEditor = property.format === "textarea"  && property.maxLength === 5000;
      
      const getTranslationCount = () => {
        const translationKey = `${fieldKey}_translations`;
        const translations = formData[translationKey];
        if (translations) {
          return Object.keys(translations).length;
        }
       
      };

    const getFieldValue = () => {
    // For non-translation fields
    if (!property?.translation) {
      if (fieldKey.startsWith('eclass:') || fieldKey.startsWith('eclass#')) {
        const eclassValue = formData[`eclass:${fieldKey.split(/eclass[:#]/)[1]}`];
        const value = eclassValue ?? formData[fieldKey];
        return value ?? '';
      }
      const directValue = formData[fieldKey];
      return directValue ?? '';
    }

    // For translation fields (existing logic)
      const directValue = formData[fieldKey];
      if (directValue && typeof directValue === 'string') {
        return directValue;
      }

      const translationKey = `${fieldKey}_translations`;
      const translations = formData[translationKey];
      if (translations) {
        const defaultTranslation = Object.values(translations).find(
          (t: any) => t.default === true
        );
        if (defaultTranslation) {
          return defaultTranslation.value;
        }
      }

      return '';
    };

    // Get translations for the dialog
    const getTranslationValue = () => {
      const translationKey = `${fieldKey}_translations`;
      return formData[translationKey] || null;
    };

  const handleInputChange = (newValue: string) => {
    if (property?.translation) {
      const translationObject = {
        English: {
          value: newValue,
          default: true
        }
      };

      setFormData(prev => ({
        ...prev,
        [fieldKey]: translationObject,  // Store simple value
        [`${fieldKey}_translations`]: translationObject  // Store translations
      }));
    } else {
      handleChange(
        normalizedKey,
        newValue,
        setFormData,
        formData,
        schema
      );
    }
  };
   const handleDialogSave = (translations: Record<string, any>) => {
      const sanitizedTranslations = Object.entries(translations).reduce(
        (acc: Record<string, any>, [lang, trans]: [string, any]) => {
          acc[lang] = {
            ...trans,
            value: trans.value 
          };
          return acc;
        },
        {}
      );

      setFormData(prev => ({
        ...prev,
        [fieldKey]: sanitizedTranslations,
        [`${fieldKey}_translations`]: sanitizedTranslations
      }));

      setShowTranslationDialog(false);
    };

    if (isTextArea) {
      return (
        <div className="">
          <div className="flex">
            <div className="textarea-container flex-grow-1">
              <InputTextarea
                id={normalizedKey}
                value={getFieldValue()}
                onChange={(e) => handleInputChange(e.target.value)}
                className="custom-textarea-full"
                onFocus={() => handleFocus(normalizedKey, setFocusedFields)}
                onBlur={() => handleBlur(normalizedKey, setFocusedFields)}
                readOnly={
                  (fieldKey === 'product_name' || property.model) &&
                  (currentPath.includes('create-asset') ||
                    currentPath.includes('create-batch-assets') ||
                    currentPath.includes('asset/edit'))
                }
                placeholder={(property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")))? "--" : "Enter Description"}
                // tooltip={property.description}
                rows={5}
                autoResize={true}
              />
            </div>
            {property?.translation && (
                <TranslationDialog
                  visible={showTranslationDialog}
                  onHide={() => setShowTranslationDialog(false)}
                  fieldKey={normalizedKey}
                  value={getTranslationValue()}
                  title={property?.title || normalizedKey}
                  onSave={handleDialogSave}
                  key={getFieldValue()}
                  name={''}
                  translationCount={getTranslationCount()}
                  readOnly={property.model}
                  isEditor={isEditor}
                  isTextArea={isTextArea}
                />
            )}
          </div>
        </div>
      );
    }
      if (isEditor) {
      const handleEditorChange = (newValue: string) => {
        if (property?.translation) {
          setFormData((prev) => {
            const existingTranslations = {
              ...(prev[`${fieldKey}_translations`] || {})
            };
            // Find whichever language is currently default
            const defaultLang =
              Object.keys(existingTranslations).find(
                (lang) => existingTranslations[lang]?.default
              ) || "English"; // fallback if none

            // Update just that language
            existingTranslations[defaultLang] = {
              ...existingTranslations[defaultLang],
              value: newValue,
              default: true
            };

            return {
              ...prev,
              [fieldKey]: existingTranslations,
              [`${fieldKey}_translations`]: existingTranslations
            };
          });
        } else {
          handleChange(
            normalizedKey,
            newValue,
            setFormData,
            formData,
            schema
          );
        }
      };
      
    const handleEditorBlur = (content: string) => {
      const sanitizedContent = sanitizeHtml(content);
      handleEditorChange(sanitizedContent);
    };

      return (
        <div className="custom_dropdown_wrapper" style={{ height: 'auto', minHeight: '', marginBottom: '' }}>
            <QuillEditor
              value={getFieldValue()}
              onChange={handleEditorChange}
              onBlur={handleEditorBlur}
              readOnly={
                currentPath.includes("view") || 
                (fieldKey === 'product_name' || property.model) &&
                (currentPath.includes('create-asset') ||
                  currentPath.includes('create-batch-assets') ||
                  currentPath.includes('asset/edit'))
              }
              placeholder={currentPath.includes("view") || 
                (fieldKey === 'product_name' || property.model) &&
                (currentPath.includes('create-asset') ||
                  currentPath.includes('create-batch-assets') ||
                  currentPath.includes('asset/edit')) ? '- -' : 'Enter Description'}
              sanitize={false}
            />
          {property?.translation && (
              <TranslationDialog
                visible={showTranslationDialog}
                onHide={() => setShowTranslationDialog(false)}
                fieldKey={normalizedKey}
                value={getTranslationValue()}
                title={property?.title || normalizedKey}
                onSave={handleDialogSave}
                key={`${fieldKey}-${JSON.stringify(getTranslationValue())}`}
                name={''}
                translationCount={getTranslationCount()}
                readOnly={property.model}
                isEditor={isEditor}       
                isTextArea={isTextArea} 
              />
          )}
        </div>
      );
    }
    return (
      <div className="custom_dropdown_wrapper">
        <InputText
          id={normalizedKey}
          value={getFieldValue()}
          onChange={(e) => handleInputChange(e.target.value)}
          className="custom-input-full"
          onFocus={() => handleFocus(normalizedKey, setFocusedFields)}
          onBlur={(e) => {
            handleBlur(normalizedKey, setFocusedFields);
            handleInputChange(e.target.value.trim());
          }}
          readOnly={(
            ((formData.batch_type === "Batch with Group" && currentPath.includes("asset/edit")) && 
                (fieldKey === 'batch_group_id' || fieldKey === "batch_number")) ||
        
            ((formData.batch_type === "Batch with Serial Number" && currentPath.includes("asset/edit")) && 
                (fieldKey === "batch_number" || fieldKey === "asset_serial_number")) ||
        
            (((formData.batch_type === "" || formData.batch_type === "NULL" ) && currentPath.includes("asset/edit")) && 
                fieldKey === "asset_serial_number") ||
        
            ((formData.batch_type === "Batch without Serial Number" && currentPath.includes("asset/edit")) && 
                fieldKey === "batch_number") ||
        
            ((fieldKey === 'product_name' || property.model) && 
                (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")))
        )}
          // tooltip={property.description}
          placeholder={currentPath.includes("view") || 
            (fieldKey === 'product_name' || property.model) &&
            (currentPath.includes('create-asset') ||
              currentPath.includes('create-batch-assets') ||
              currentPath.includes('asset/edit')) ? '- -' : property.title}
        />
        {property?.translation && (
            <TranslationDialog
              visible={showTranslationDialog}
              onHide={() => setShowTranslationDialog(false)}
              fieldKey={normalizedKey}
              value={getTranslationValue()}
              title={property?.title || normalizedKey}
              onSave={handleDialogSave}
              key={getFieldValue()}
              name={''}
              translationCount={getTranslationCount()}
              readOnly={property.model}
              isEditor={isEditor}       
              isTextArea={isTextArea} 
            />
        )}
      </div>
    );
  };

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
    const newValue = e.value;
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
  const renderDateField = () => {
    const fieldValue = formData[fieldKey] || null;

    const parseDateValue = (value: string| Date) => {
      if (value instanceof Date) {
        return value;
      }
      if (typeof value !== 'string') {
        return null;
      }
      if (value.includes('.')) {
        const [day, month, yearTime] = value.split(".");
        const [year, time] = yearTime.split(" ");
        const [hours, minutes, seconds] = time.split(":");
        return new Date(
          parseInt(year),
          parseInt(month) - 1,
          parseInt(day),
          parseInt(hours),
          parseInt(minutes),
          parseInt(seconds)
        );
      } else {
        return new Date(value);
      }
    };
    const isDateTime = property.format === 'datetime';

    return (
      <div className="custom-calendar-wrapper">
        <Calendar
          id={fieldKey}
          value={fieldValue ? parseDateValue(fieldValue) : null}
          onChange={(e) => {
            if (e.value) {
              const d = new Date(e.value);
              const Y = d.getFullYear();
              const M = String(d.getMonth() + 1).padStart(2, '0');
              const D = String(d.getDate()).padStart(2, '0');
              const h = String(d.getHours()).padStart(2, '0');
              const m = String(d.getMinutes()).padStart(2, '0');
              const s = String(d.getSeconds()).padStart(2, '0');
              const formatted = isDateTime
                ? `${Y}-${M}-${D}T${h}:${m}:${s}`
                : `${Y}-${M}-${D}`;
              handleChange(fieldKey, formatted, setFormData, formData, schema);
            } else {
              handleChange(fieldKey, null, setFormData, formData, schema);
            }
          }}
          disabled={property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))}
          dateFormat={isDateTime ? "yy-mm-dd" : "yy-mm-dd"}
          showTime={isDateTime}
          showSeconds={isDateTime}
          showIcon
          placeholder={isDateTime ? "YYYY-MM-DD HH:mm:ss" : "YYYY-MM-DD"}
          className="custom-calendar-wrapper custom-calendar"
          panelClassName="custom_calendar_panel"
        />
      </div>
    );
  };


  const handleFileSelect = async (file: File | undefined) => {
    if (!file) return;

    const maxSize = 5 * 1024 * 1024;  
    if (file.size > maxSize) {
      toast.current?.show({ severity: 'error',  summary: t("asset:fileLarge"),  detail: t("asset:fileLarge2"),  life: 5000  });
      return;
    }
    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf';

    if (isImage && !['image/jpg', 'image/png', 'image/jpeg'].includes(file.type)) {
      toast.current?.show({severity: 'error',summary: t("asset:invalidFormat"),detail: t("asset:uploadFormat"),life: 5000 });
      return;
    }
    if (property?.contentMediaType === 'application/pdf' && !isPdf) {
      toast.current?.show({severity: 'error', summary: t("asset:invalidFormatFile"), detail: t("asset:uploadFormat2"), life: 5000 });
      return;
    }

    const url = await handleUpload(file, fieldKey, setFileLoading, setFormData, formData, API_URL, toast);
    
    // Reset states before new upload
    if(url) {
      if (isImage) {
        setFileName(file.name);
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else if (isPdf) {
        setPdfFileName(file.name);
      }
    }
  };

useEffect(() => {
  if ((isMultiPdfUpload || property?.contentMediaType === "application/pdf") && Array.isArray(value)) {
    const existingFiles = value.map((url, index) => ({
      name: url.split('/').pop() || `File ${index + 1}`,
      url: url
    }));
    setUploadedFiles(existingFiles);
  }
}, [value, isMultiPdfUpload, property?.contentMediaType]);

  const handleDownload = async (url: string, filename: string) => {
    try {
      if (!url || url === 'NULL') {
        toast.current?.show({severity: 'error', summary: t("asset:downloadFailed"),detail: t("asset:invalidFile")});
        return;
      }

      // Extract filename from S3 URL
      const s3Filename = url.split('/').pop();
      if (!s3Filename) {
        toast.current?.show({severity: 'error', summary: t("asset:downloadFailed"),detail: t("asset:invalidFile")});
        return;
      }

      // Use the backend API endpoint to download the file
      const response = await fetch(`${API_URL}/file/by-name/${s3Filename}`, {
        method: 'GET',
      });

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename || s3Filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);

      toast.current?.show({severity: 'success',summary: 'Success',detail: t("asset:fileDownload")});
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        toast.current?.show({severity: 'error',summary: t("asset:downloadFailed"),detail: error.response?.data.message });
      } else {
        toast.current?.show({severity: 'error',summary: t("asset:downloadFailed"),detail: t("asset:failFileDownload") });
      }
    }
  };
  const handleMultiFileSelect = async (files: FileList | null) => {

    if (!files) return;
  
    const filesArray = Array.from(files);
    let newUploadedFiles: UploadedFile[] = [];
      
      const maxSize = 5 * 1024 * 1024;
        for (const file of filesArray) {
          if (file.size > maxSize) {
            toast.current?.show({ severity: 'error',  summary: t("asset:fileLarge"), detail: t("asset:fileLarge2"),  life: 5000 });
            return;
          }
        }
        if (isMultiPdfUpload || property?.contentMediaType === 'application/pdf') {
          const nonPdfFiles = filesArray.filter(file => file.type !== 'application/pdf');
          if (nonPdfFiles.length > 0) {
            toast.current?.show({ severity: 'error',  summary: t("asset:invalidType"),  detail: t("asset:uploadFormat2"),  life: 5000   });
            return;
          }
        }
  
    for (const file of filesArray) {
      if (file.type === 'application/pdf') {
        try {
          setFileLoading(prev => ({ ...prev, [file.name]: true }));
          // Upload file and get URL
          const url = await handleUpload(file, fieldKey, setFileLoading, setFormData, formData, API_URL, toast);
          
          if (url) {
            newUploadedFiles.push({
              name: file.name,
              url: url
            });
          }
        } catch (error) {
          if (axios.isAxiosError(error) && error.response) {
            toast.current?.show({severity: 'error',summary: t("asset:downloadFailed"),detail: error.response?.data.message });
          } else {
            toast.current?.show({
              severity: 'error',
              summary: t("asset:uploadFailed"),
              detail: t("asset:uploadFailed") + `${file.name}`
            });
          }
        } finally {
          setFileLoading(prev => ({ ...prev, [file.name]: false }));
        }
      }
    }
  
    // Get existing files
    const existingFiles = typeof value === 'string' && value && value !== 'NULL'
      ? [{ name: value.split('/').pop() || 'file', url: value }]
      : Array.isArray(value) ? value.map((url) => ({
          name: url.split('/').pop() || 'file',
          url: url
        }))
      : [];
  
    // Combine existing and new files
    const combinedFiles = [...existingFiles, ...newUploadedFiles];
    
    // Update form data with all URLs
    const allUrls = combinedFiles.map(file => file.url);
  
    
    // If the field is meant for single files, only keep the latest
    if (!property?.type || !property?.enum ) {
      handleChange(fieldKey, allUrls[allUrls.length - 1], setFormData, formData, schema);
    } else {
      handleChange(fieldKey, allUrls, setFormData, formData, schema);
    }
    if (property?.type=== "object" &&  !property?.enum ) {
      handleChange(fieldKey, allUrls, setFormData, formData, schema);
    }
    
    setUploadedFiles(combinedFiles);
  };
  const handleChangeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  const handleDeleteImage = () => {
    setImagePreview(null);
    setFileName(null);
    handleChange(fieldKey, null, setFormData, formData, schema);
  };

  const handleDeletePdf = () => {
    setPdfFileName(null);
    handleChange(fieldKey, null, setFormData, formData, schema);
  };

  const handleDeleteFile = (fileToDelete: UploadedFile) => {
    const updatedFiles = (typeof value === 'string' ? 
      [{ name: value.split('/').pop() || 'file', url: value }] : 
      uploadedFiles
    ).filter(file => file.url !== fileToDelete.url);
    
    setUploadedFiles(updatedFiles);
    
    // Update form data with remaining URLs
    const remainingUrls = updatedFiles.map(file => file.url);
    
    // If the field is meant for single files, only keep the last one
    if (!property?.type || property.type !== 'array') {
      handleChange(fieldKey, remainingUrls[0] || null, setFormData, formData, schema);
    } else {
      handleChange(fieldKey, remainingUrls, setFormData, formData, schema);
    }
    if (property?.type=== "object" &&  !property?.enum ) {
      handleChange(fieldKey, remainingUrls[remainingUrls.length - 1], setFormData, formData, schema);
    } else {
      handleChange(fieldKey, remainingUrls, setFormData, formData, schema);
    }

  };

  const renderMultiPdfUpload = () => {
    // files array from either string or array value
    const currentFiles = typeof value === 'string' && value && value !== 'NULL' 
      ? [{ name: value.split('/').pop() || 'file', url: value }]
      : Array.isArray(value) ? value.map((url, index) => ({
          name: url.split('/').pop() || `File ${index + 1}`,
          url: url
        })) 
      : [];

    return (
      <div className="file_uploader_small">
        <div className="uploaded_files_wrapper">
          {currentFiles.map((file, index) => (
            <div key={index} className="uploaded_file_chip">
              <div className="file-info">
                <div 
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleDownload(file.url, file.name)}
                >
                  {file.name}
                </div>
              </div>
              <img
                src="/render-form/close_icon.svg"
                width={16}
                height={16}
                alt="delete"
                onClick={() => {
                  if(!(property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")))) {
                  handleDeleteFile(file)
                  }
                }}
                className="delete-icon"
              />
            </div>
          ))}
          <div
            className={`upload_button ${(
              property.model &&
              (currentPath.includes("create-asset") ||
                currentPath.includes("create-batch-assets") ||
                currentPath.includes("asset/edit"))
            ) ? "readonly" : ""}`}
            onClick={() => {
              if(!(property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")))) {
                fileInputRef.current?.click()
              }
            }}
            tabIndex={0}
          >
            <img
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
          multiple
          onChange={(e) => {
            handleMultiFileSelect(e.target.files);
          }}
          style={{ display: 'none' }}
         
        />
      </div>
    );
  };

  const renderEnumField = () => {
    const normalizedKey = fieldKey.startsWith('eclass#') ? 
      `eclass:${fieldKey.split(/eclass[:#]/)[1]}` : 
      fieldKey;

    // Get the value with proper eclass key format and filter out empty strings
    const fieldValue = formData[fieldKey] ?? formData[normalizedKey] ?? [];
    const currentValue = Array.isArray(fieldValue) ? 
      fieldValue.filter((value: string) => value !== '' && value !== null && value !== undefined) : 
      fieldValue !== '' ? [fieldValue] : [];

    if (isMultiPdfUpload) {
      return renderMultiPdfUpload();
    }
 
    
    if (isMultiAdd) {
      const multiAddValues = Array.isArray(fieldValue)
        ? fieldValue.filter((value: string) => value !== '')
        : typeof fieldValue === 'string' && fieldValue !== ''
        ? [fieldValue]
        : [];
    
   
    
      return (
        <div className="custom_dropdown_wrapper multi-add-wrapper">
          <Chips
            value={multiAddValues}
            onChange={(e) => {
              // Prevent duplicates and update the state
              handleChange(normalizedKey, e.value, setFormData, formData, schema);
            }}
            disabled={property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))}
            placeholder={(property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))) ? "--" : t("asset:addItems")}
            max={property.maxItems || undefined}
            allowDuplicate={false}
            className='multi-add-items'
          />
          
        </div>
      );
    }
    
    
    let value: any[] = [];
    //handle the case of single object where we convert {}  as [{}] :  array of objects
    const arrayifiedValue = Array.isArray(fieldValue)  ? fieldValue  : fieldValue !== null && fieldValue !== undefined && fieldValue !== '' ? [fieldValue] : [];
    if (arrayifiedValue.length > 0) {value = arrayifiedValue .map((item: any) => {
      if (typeof item === 'object' && item !== null) {
        const key = Object.keys(item)[0];
        if (key) {
          const newKey = key.split("/").pop();
          // Create a new object keyed by the last piece of the URL
          return { [newKey!]: Object.values(item)[0] };
        }
      }
      return item;
    })
      .filter((item) => item !== '' && item !== null && item !== undefined);
    }

    if (property.quantity) {
      return (
        <RenderQuantityField 
          value={value} 
          enumOptions={property.enum ? property.enum : []} 
          quantity={property.quantity} 
          fieldKey={fieldKey} 
          formData={formData} 
          setFormData={setFormData} 
          schema={schema}
        />
      );
    }

    if (property?.enum && (fieldKey.startsWith('eclass:') || fieldKey.startsWith('eclass#'))) {
      return (
        <div className="custom-multiselect-wrapper">
          <MultiSelect
            id={normalizedKey}
            value={currentValue}
            options={property.enum}
            filter
            onChange={(e) => {
              const filteredValue = e.value.filter((val: string) => val !== '');
              handleChange(normalizedKey, filteredValue, setFormData, formData, schema);
            }}
            disabled={property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))}
            className="custom_dropdown w-full"
            panelClassName="global_dropdown_panel"

            placeholder={(property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")))? "--" : "Select options"}
           
            // tooltip={property.description}

            display="chip"
          />
        <span className="multiselect-icon-wrapper">
          <img
            src="/render-form/dropdown_bi_arrow.svg"
            height={24}
            width={16}
            alt="dropdown_icon"
            className="dropdown-icon"
          />
        </span>
        </div>
      );
    }

    const enumOptionsRaw: string[] = Array.isArray(property.enum) ? property.enum : Array.isArray(property.items?.enum)? property.items!.enum : [];
    return (
      <div className="custom-multiselect-wrapper">
        <MultiSelect
          id={normalizedKey}
          value={currentValue}
          options={enumOptionsRaw}
          filter
          onChange={(e) =>
            handleChange(normalizedKey, e.value, setFormData, formData, schema)
          }
          disabled={property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))}
          className="custom_dropdown w-full "
          panelClassName="global_dropdown_panel dynamic_multi_select_field"
          placeholder={(property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")))? "--" : "Select options"}
         display="chip"
         itemClassName='filter_dropdown_item'
          // tooltip={property.description}
        />
       <span className="multiselect-icon-wrapper">
        <img
          src="/render-form/dropdown_bi_arrow.svg"
          height={24}
          width={16}
          alt="dropdown_icon"
          className="dropdown-icon"
        />
      </span>
      </div>
    );  
  };

  const renderNumberOrYear = () => {
    const normalizeEclassKey = (key: string) => {
      if (key.startsWith('eclass#')) {
        return `eclass:${key.split('eclass#')[1]}`;
      }
      if (key.startsWith('eclass:')) {
        return key;
      }
      return key;
    };

    const normalizedKey = normalizeEclassKey(fieldKey);
    const getFieldValue = () => {
      // For non-translation fields
      if (!property?.translation) {
        if (fieldKey.startsWith('eclass:') || fieldKey.startsWith('eclass#')) {
          const eclassValue = formData[`eclass:${fieldKey.split(/eclass[:#]/)[1]}`];
          const value = eclassValue ?? formData[fieldKey];
          return value ?? '';
        }
        const directValue = formData[fieldKey];
        return directValue ?? '';
      }

      // For translation fields (existing logic)
      const directValue = formData[fieldKey];
      if (directValue && typeof directValue === 'string') {
        return directValue;
      }

      const translationKey = `${fieldKey}_translations`;
      const translations = formData[translationKey];
      if (translations) {
        // Find default translation
        const defaultTranslation = Object.values(translations).find(
          (t: any) => t.default === true
        );
        if (defaultTranslation) {
          return defaultTranslation.value;
        }
      }

      return '';
    };
    const fieldValue = getFieldValue();

    if (fieldKey === 'manufacturing_year') {
      const currentYear = new Date().getFullYear();
      const minDate = new Date(currentYear - 100, 0, 1);
      const maxDate = new Date(currentYear, 11, 31);

      return (
        <div className="custom_input_wrapper">
          <Calendar
            id={normalizedKey}
            value={value ? new Date(value + 'T00:00:00') : null}
            onChange={(e) => {
              if (e.value) {
                const date = new Date(e.value);
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                const formattedDate = `${year}-${month}-${day}`;
                handleChange(normalizedKey, formattedDate, setFormData, formData, schema);
              } else {
                handleChange(normalizedKey, null, setFormData, formData, schema);
              }
            }}
            dateFormat="dd/mm/yy"
            placeholder={t("asset:chooseDate")}
            className="custom-calendar-wrapper custom-calendar"
            panelClassName="custom_calendar_panel"
            minDate={minDate}
            maxDate={maxDate}
            showTime={false}
            showSeconds={false}
            showMillisec={false}
            showIcon
            // tooltip={property.description}
          />
        </div>
      );
    }
    const numberTypeReadOnly= (property.segment === "environment" && (!property.parents || property.parents.length === 0 || property.hasChildren)) ||
      (property.model && (
        currentPath.includes("create-asset") ||
        currentPath.includes("create-batch-assets") ||
        currentPath.includes("asset/edit"))
      )
    
    const unitField = `${fieldKey}_unit`;
    const unitOpts = property?.unit && Array.isArray(property?.unit) ? property.unit.map((u) => ({ label: u, value: u })): [];
    
    const onUnit = (newUnit: string) => {
      setUnit(newUnit);
      handleChange(unitField, newUnit, setFormData, formData, schema);
    };
     
  
  return (
    <div className={`component_section_link_wrapper ${router?.locale === 'de' ? 'large': ''}`}>
      <div className="custom-number-wrapper" ref={numberInputRef}>
      <div className="custom-number-input-container">
        <InputNumber
          id={normalizedKey}
          value={fieldValue}
          onChange={(e) => {
            const newValue = e.value;
            handleChange(normalizedKey, newValue, setFormData, formData, schema);
            setTempValue(newValue?.toString() ?? '');
            setTimeout(calculateUnitPosition, 0);
          }}
          onFocus={handleNumberFocus}
          onBlur={handleNumberBlur}
          className={`custom-input-number ${fieldValue ? 'has-value' : ''}`}
          readOnly={numberTypeReadOnly}
          useGrouping={false}
          minFractionDigits={1}
          maxFractionDigits={6}
          allowEmpty={true}
          mode="decimal"
          // tooltip={property.description}
          placeholder="0.0"
          // suffix = {property?.unit && !Array.isArray(property.unit) ? ` ${property.unit}` : undefined}
          inputStyle={{border: 'none !important'}}
        />
        {Array.isArray(property.unit) ? (
          <Dropdown
            value={unit}
            style={{left: `calc(${String(value).length || 1}ch + 40px)`,  transition: 'left 100ms linear'}}
            options={unitOpts}
            onChange={e => onUnit(e.value)}
            className="unit-dropdown"
            panelClassName="global_dropdown_panel"
            readOnly={
              property.model &&
              (currentPath.includes('create-asset') ||
                currentPath.includes('create-batch-assets') ||
                currentPath.includes('asset/edit'))
            }
            disabled={
              property.model &&
              (currentPath.includes('create-asset') ||
                currentPath.includes('create-batch-assets') ||
                currentPath.includes('asset/edit'))
            }
          />
        ) : ("unit" in property) ? (
          <span
            // className={`custom-unit-inside ${fieldValue ? 'has-value' : ''}`}
            className='unit-dropdown p-dropdown'
            style={{left: `calc(${String(value).length || 1}ch + 40px)`,  transition: 'left 100ms linear'}}
          >
            {property.unit}
          </span>
        ) : null }
        {showNumberControls && (
          <div className="custom_input_actions">
            <button
              className="custom_input_reset"
              type='button'
              onClick={() => {
                handleCancelNumber();
                handleChange(normalizedKey, null, setFormData, formData, schema);
              }}
              tabIndex={0}
            >
              <img
                src="/render-form/close_icon.svg"
                width={16}
                height={16}
                alt="cancel"
              />
            </button>
            <button
              className="number-control-button confirm-button custom_input_save"
              type='button'
              onClick={() => {
                handleConfirmNumber();
                if (tempValue !== '') {
                  const numValue = parseFloat(tempValue);
                  if (!isNaN(numValue)) {
                    const formattedValue = numValue > 0 ? Math.floor(numValue * 1e6) / 1e6 : 0.0;
                    handleChange(normalizedKey, formattedValue, setFormData, formData, schema);
                  }
                }
              }}
              tabIndex={0}
            >
              <img
                src="/render-form/save_icon.svg"
                width={16}
                height={16}
                alt="confirm"
              />
            </button>
          </div>
        )}
        {/* {property?.unit && (
          <span
            ref={unitRef}
            className={`custom-unit-inside ${fieldValue ? 'has-value' : ''}`}
            style={{
              left: `${inputWidth}px`
            }}
          >
            {property.unit}
          </span>
        )} */}
      </div>
    </div>
    {(!disableChildComponents && ['material_level_co2', 'ingredient_level_co2', 'packaging_level_co2'].includes(fieldKey)) && (
        <button className='global-button is-link' style={{textDecoration: 'underline', textWrap: 'nowrap'}} type='button' onClick={() => handleScroll(fieldKey)}>{fieldKey === "material_level_co2" ? t("overview:edit_materials") : fieldKey === "ingredient_level_co2" ? t("overview:edit_ingredients") : fieldKey === "packaging_level_co2" ? t("overview:edit_packaging") : null}</button>
    )}
    </div>
  );
};

  return (
    // Render product image field separately
    isProductImage ? (
      <div className="custom-form-field image-field">
        <div className="image-field-wrapper">
          <label className="custom-field-label-above">
            {t("overview:productImage")}
          </label>
          <div className="custom-image-container">
            <div
              className="custom-image-upload"
              onClick={() => {
                if(!(property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")))) {
                  fileInputRef.current?.click()
                }
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpg, image/png, image/jpeg" 
                onChange={(e) => e.target.files && handleFileSelect(e.target.files[0])}
                className="custom-hidden"
              />
              {imagePreview ? (
                <div className="custom-image-preview-wrapper">
                  <img 
                    src={imagePreview} 
                    alt="Product" 
                    className="custom-image-preview"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/render-form/camera-01.svg";
                      target.className = "custom-icon-camera";
                    }}
                  />
                </div>
              ) : (
                <img src="/render-form/camera-01.svg" alt="Upload" className="custom-icon-camera" />
              )}
            </div>
            {imagePreview && (
              <div className="custom-image-actions">
                <Button
                  label={t("overview:change")}
                  className="custom-button custom-button-change"
                  onClick={handleChangeClick}
                  disabled={property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))}
                />
                <Button
                  label={t("overview:delete")}
                  className="custom-button custom-button-delete"
                  onClick={handleDeleteImage}
                  disabled={property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    ) : (
      // Main render for all other field types
      <div className="custom-field-row">
      <label className="custom-field-label" htmlFor={fieldKey}>
        <div style={{ display: 'inline', alignItems: 'center', gap: '0px' }}>
          {property?.title}
          {property?.model === true && !(currentPath.includes("/model-object/create") || currentPath.includes("/model-object/edit/"))
          }
          {isRequiredField(fieldKey) && (
            <span className="global-required-asterisk">
              *
              </span>
          )}
          {property?.description && (
            <span>
          <InfoElement content={property.description} position='top' />
          </span>
        )}
        </div>
        {property?.unit && property.type !== "number" && (
          <span className="custom-unit">({property.unit})</span>
        )}
      </label>

        <div className="custom-field-input">
          {property?.contentMediaType?.startsWith("image/") ? (
            <div className="file_uploader_small">
              <div className="uploaded_files_wrapper">
                {(imagePreview || fileName || value) && (
                  <div className="uploaded_file_chip">
                    <div 
                      style={{ cursor: 'pointer' }}
                      onClick={() => value && value !== 'NULL' && handleDownload(value, fileName || 'image')}
                    >
                      {fileName || value?.split('/').pop() || 'Uploaded Image'}
                    </div>
                    <img
                      src="/render-form/close_icon.svg"
                      width={16}
                      height={16}
                      alt="cancel_icon"
                      className='custom_input_reset'
                      onClick={() => {
                        if(!(property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")))) {
                          handleDeleteImage()
                        }
                      }}
                    />
                  </div>
                )}
                <div
                  className={`upload_button ${(
                    property.model &&
                    (currentPath.includes("create-asset") ||
                      currentPath.includes("create-batch-assets") ||
                      currentPath.includes("asset/edit"))
                  ) ? "readonly" : ""}`}
                  onClick={() => {
                    if(!(property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")))) {
                      fileInputRef.current?.click()
                    }
                  }}
                  tabIndex={0}
                >
                  <img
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
          ) : (property?.type === "string" || property?.type === "number") && property.enum ? (
              renderBooleanField()
            ) :property?.type === "string" && !property.enum ? (
            <>
         {property?.type === "string" && !property.enum
          ? renderStringInput()
          : null}
        </>
          ) : property?.type === "number" ? (
            renderNumberOrYear()
          ) : property?.type === "date" ? (
           renderDateField()
          ): property?.type === "boolean" ? (
            RenderNonEnumBooleanField()
          ) : property?.enum ||  (property?.type === 'array' && Array.isArray(property.items?.enum)) || isMultiPdfUpload ? (
            renderEnumField()
          ): property?.type === "label" ? (
            <label className="custom-field-label-above">
            {property?.title}
          </label>
          ) : property?.contentMediaType === "application/pdf" ? (
            <div className="file_uploader_small">
              <div className="uploaded_files_wrapper">
                {(pdfFileName || (value && value !== 'NULL')) && (
                  <div className="uploaded_file_chip">
                    <div 
                      style={{ cursor: 'pointer' }}
                      onClick={() => value && value !== 'NULL' && handleDownload(value, pdfFileName || value.split('/').pop() || 'document.pdf')}
                    >
                      {pdfFileName || (value && value !== 'NULL' ? value.split('/').pop() : 'Uploaded PDF')}
                    </div>
                    <img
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
                  onClick={() => {
                    if(!(property.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit")))) {
                      fileInputRef.current?.click()
                    }
                  }}
                  tabIndex={0}
                >
                  <img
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
        
        {property.isCustom && (
          <div className="flex gap-2">
            <div className='flex gap-2 align-items-center justify-content-center'>

            <img
              src="/button_icons/pencil-edit-01.svg"
              width={16}
              height={16}
              alt="edit"
              onClick={() => onEdit?.(fieldKey)}
              className="field-action-icon"
              style={{ cursor: 'pointer' }}
            />
            </div>
         
            <div className='delete-icon-wrapper'>
              
            <img
              src="/button_icons/delete-02.svg"
              width={16}
              height={16}
              alt="delete"
              onClick={() => onDelete?.(fieldKey)}
              className="field-action-icon"
              style={{ cursor: 'pointer' }}
            />
             </div>
           
          </div>
        )}
      </div>
    )
  );
};

export default RenderField;