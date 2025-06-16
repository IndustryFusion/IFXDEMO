import React, { useState, useMemo, useEffect, Dispatch, SetStateAction } from 'react';
import RenderField from './render-asset-fields';
import DimensionsField from '@/components/render-field/dimensions';  
import "@/styles/render-field/render-card.css";
import { handleChange } from "@/utility/form-util";  
import { useTranslation } from 'next-i18next';
import { Button } from 'primereact/button';
import CustomFieldDialog from '../pdt-form/add-custom-fields-dialog';
import { buildCustomProperty } from '@/utility/pdt-form/utils';
import { getAccessGroup } from "@/utility/indexed-db";
import { createCustomProperties, updateCustomProperties, deleteCustomProperties } from '@/utility/templates';
import { useRouter } from 'next/router';
import type { Schema } from '@/interfaces/assetTypes';

interface RenderCardProps {
  title: string;
  keys: string[];
  schema: any;
  formData: Record<string, any>;
  setFormData: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  focusedFields: Record<string, boolean>;
  setFocusedFields: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  fileUploadKey: number;
  setFileLoading: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  fileLoading: Record<string, boolean>;
  API_URL: string;
  toast: React.RefObject<any>;
  assetCategory: string|undefined;
  defaultExpanded: boolean;
  changedFields?: Record<string, any>;
  setAllComponentStatus: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  sectionRef?: React.RefObject<HTMLDivElement>; 
  templates: any;
  setSchema: Dispatch<SetStateAction<Schema>>;
}

export interface PropertiesType {
  segment: string;
  model: boolean;
  owner_ref: string;
  title: string;
  description: string;
  unit?: string;
  type: string;
  translation?: boolean;
  format?: string;
  maxLength?: number;
  contentMediaType?:string;
  contentEncoding?:string;
  enum?: string[];
  isCustom: boolean;
  dataType?: string;
  accuracy?: string;
  bindingPoint?: string | [];
  functionTopic?: string;
  path?: string;
  map?: string;
}

const ViewRenderCard: React.FC<RenderCardProps> = ({
  title,
  keys,
  schema,
  formData,
  setFormData,
  focusedFields,
  setFocusedFields,
  fileUploadKey,
  setFileLoading,
  fileLoading,
  API_URL,
  toast,
  assetCategory,
  defaultExpanded = true,
  changedFields,
  sectionRef,
  setAllComponentStatus,
  templates,
  setSchema
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [ categoryStatus, setCategoryStatus ] = useState<boolean>(false);
  const { t } = useTranslation(["overview"]);
  const batchWithGroupExcludedKeys = ["items_per_batch","asset_serial_number"];
  const batchWithSerialNumberExcludedKeys = ["items_per_batch","items_per_group","batch_group_id"];
  const batchWithoutSerialNumberExcludedKeys = ["items_per_group","","batch_group_id","asset_serial_number"];
  const batchTypeNullExcludedKeys =["batch_type","items_per_batch","items_per_group","batch_group_id"];
  const [showCustomFieldDialog, setShowCustomFieldDialog] = useState(false);
  const [editing, setEditing] = useState<null | { key: string; prop: any }>(null);
  const [localKeys, setLocalKeys] = useState<string[]>(keys);   
  const [localSchema, setLocalSchema] = useState<any>(schema);  
  const router = useRouter(); 

  // Clean form data by removing NULL and NaN values
  const cleanFormData = useMemo(() => {
    const cleaned: Record<string, any> = {};
    Object.entries(formData).forEach(([key, value]) => {
      if (value === 'NULL' || value === 'NaN' || (typeof value === 'number' && isNaN(value))) {
        cleaned[key] = '';
      } else if (typeof value === 'object' && value !== null) {
        // Check if the value has URL-formatted keys
        const hasUrlKeys = Object.keys(value).some(k => k.includes('https://industry-fusion.org'));
        
        if (hasUrlKeys) {
          // Keep the original structure for objects with URL keys
          cleaned[key] = value;
        } else if (Array.isArray(value)) {
          // Handle arrays by filtering out empty/null values
          const filteredArray = value.filter(item => item !== null && item !== '' && item !== 'NULL');
          cleaned[key] = filteredArray.length > 0 ? filteredArray : value;
        } else {
          cleaned[key] = value;
        }
      } else {
        cleaned[key] = value;
      }
    });
    return cleaned;
  }, [formData]);

  const hasDimensions = keys.some(key => 
    key.includes('width') || 
    key.includes('height') || 
    key.includes('depth') ||
    key === 'https://industry-fusion.org/base/v0.1/width' ||
    key === 'https://industry-fusion.org/base/v0.1/height' ||
    key === 'https://industry-fusion.org/base/v0.1/depth'
  );

  const filteredKeys = useMemo(() => {
    if (formData.batch_type === "Batch with Group") {
      return localKeys.filter((key) => !batchWithGroupExcludedKeys.includes(key));
    }else if(formData.batch_type === "Batch with Serial Number"){
      return localKeys.filter((key) => !batchWithSerialNumberExcludedKeys.includes(key));
    }else if(formData.batch_type === "Batch without Serial Number"){
      return localKeys.filter((key) => !batchWithoutSerialNumberExcludedKeys.includes(key));
    }else if(formData.batch_type === "NULL" || formData.batch_type === ""|| !formData.batch_type ){
      return localKeys.filter((key) => !batchTypeNullExcludedKeys.includes(key));
    }
    return localKeys;
  }, [localKeys,formData.batch_type]);


  const nonDimensionKeys = filteredKeys.filter(key => 
    !key.includes('width') && 
    !key.includes('height') && 
    !key.includes('depth') &&
    key !== 'https://industry-fusion.org/base/v0.1/width' &&
    key !== 'https://industry-fusion.org/base/v0.1/height' &&
    key !== 'https://industry-fusion.org/base/v0.1/depth'
  );
  useEffect(() => setLocalKeys(keys), [keys]);

  function makeUniqueKey(label: string, existing: Record<string, any>): string {
    const base = label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

    let key = base, i = 1;
    while (existing[key]) key = `${base}_${i++}`;
    return key;
  }

  return (
    <div className="custom-card-wrapper" ref={sectionRef}>
      {/* Only show header if title exists */}
      {title && (
        <div className="custom-card-header" >
          <div className="custom-header-content">
          <div className="custom-card-title-wrapper">
            <h3 className="custom-card-title">{title}</h3>
          </div>
          </div>
        </div>
      )}
  
      <div className={`custom-card-content ${isExpanded ? 'expanded' : 'collapsed'}`}>
        <div className="custom-fields-wrapper">
          {localKeys.length > 0 ? (
            <>
              {hasDimensions &&
                (title?.toLowerCase().includes("packaging") ||
                  title?.toLowerCase().includes("verpackung")) && (
                  <DimensionsField
                    formData={cleanFormData}
                    setFormData={setFormData}
                    schema={schema}
                    handleChange={handleChange}
                  />
                )}
              {nonDimensionKeys.map((key) => (
                <RenderField
                  key={key}
                  fieldKey={key}
                  property={localSchema?.properties[key]} 
                  formData={cleanFormData}
                  setFormData={setFormData}
                  focusedFields={focusedFields}
                  setFocusedFields={setFocusedFields}
                  fileUploadKey={fileUploadKey}
                  setFileLoading={setFileLoading}
                  fileLoading={fileLoading}
                  API_URL={API_URL}
                  toast={toast}
                  schema={localSchema}
                  assetCategory={assetCategory}
                  isReadOnly={true}
                />
              ))}
            </>
          ) : (
            <div className="custom-no-data">{t("overview:no_fields")}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewRenderCard;
