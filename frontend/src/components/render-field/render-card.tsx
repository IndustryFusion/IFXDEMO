import React, { useState, useMemo, useEffect } from 'react';
import RenderField from './render-asset-fields';
import DimensionsField from '@/components/render-field/dimensions';  
import "@/styles/render-field/render-card.css";
import { handleChange } from "@/utility/form-util";  
import { useTranslation } from 'next-i18next';
import { Button } from 'primereact/button';
import CustomFieldDialog from '../pdt-form/add-custom-fields-dialog';
import { buildCustomProperty } from '@/utility/pdt-form/utils';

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
}

const RenderCard: React.FC<RenderCardProps> = ({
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
  setAllComponentStatus
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [ categoryStatus, setCategoryStatus ] = useState<boolean>(false);
  const { t } = useTranslation(["overview"]);
  const batchWithGroupExcludedKeys = ["items_per_batch","asset_serial_number"];
  const batchWithSerialNumberExcludedKeys = ["items_per_batch","items_per_group","batch_group_id"];
  const batchWithoutSerialNumberExcludedKeys = ["items_per_group","","batch_group_id","asset_serial_number"];
  const batchTypeNullExcludedKeys =["batch_type","items_per_batch","items_per_group","batch_group_id"];
  const [showCustomFieldDialog, setShowCustomFieldDialog] = useState(false);

  const [localKeys, setLocalKeys] = useState<string[]>(keys);   
  const [localSchema, setLocalSchema] = useState<any>(schema);  


  // useEffect(() => {
  //   const count = keys.reduce((acc, key) => {
  //     const value = formData[key];
  //     if (
  //       value &&
  //       !(typeof value === "string" && value === "NULL") &&
  //       !(Array.isArray(value) && !value.length) &&
  //       !(
  //         typeof value === "object" &&
  //         Object.values(value).some(
  //           (item) => typeof item === "object" && item.default === true && item.value === ""
  //         )
  //       )
  //     ) {
  //       return acc + 1; // Only count valid values
  //     }
  //     return acc;
  //   }, 0);

  //   const newStatus = count > 0 && count === keys.length;
  //   const newComponentStatus = newStatus ? "complete" : "inComplete";

  //   setCategoryStatus((prev) => {
  //     if (prev !== newStatus) return newStatus;
  //     return prev;
  //   });

  //   setAllComponentStatus((prev) => {
  //     if (prev[title] !== newComponentStatus) {
  //       return { ...prev, [title]: newComponentStatus };
  //     }
  //     return prev;
  //   });
  // }, [keys, formData]);
  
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
  
  return (
    <div className="custom-card-wrapper" ref={sectionRef}>
      {/* Only show header if title exists */}
      {title && (
        <div className="custom-card-header" >
          <div className="custom-header-content">
          <div className="custom-card-title-wrapper">
            <h3 className="custom-card-title">{title}</h3>
            <img
              src="/button_icons/checkmark-circle-02.svg"
              alt="Verified"
              className="checkmark-icon"
            />
          </div>
          <div className='custom-card-title-wrapper'>
            <Button
              className='global-button is-grey add-custom-field-button'
              raised
              ref={(submitButtonRef) => {
                submitButtonRef = submitButtonRef;
              }}
              onClick={() => setShowCustomFieldDialog(true)}
            >
              <img
                src="/button_icons/add-01.svg"
                width={12}
                height={12}
                alt="Add"
                className="button-icon"
              />
              <span>Add Custom Field</span>
            </Button>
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
                />
              ))}
            </>
          ) : (
            <div className="custom-no-data">{t("overview:no_fields")}</div>
          )}
        </div>
      </div>

          

      <CustomFieldDialog
        visible={showCustomFieldDialog}
        onHide={() => setShowCustomFieldDialog(false)}
        onSave={(payload) => {
          
          const result = buildCustomProperty(payload);
          if (!Array.isArray(result) || result.length !== 2) return;
          const [propertyDef, initialValue] = result;
          const rawLabel = payload.label ?? 'custom_field';
          const base = String(rawLabel)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_|_$/g, '');
          let newKey = base;
          let i = 1;
          while (localSchema.properties[newKey]) newKey = `${base}_${i++}`;
          const descKey = `${newKey}_description`;
          const descValue = payload[`${payload.label}_description`] || '';

          setLocalSchema((prev:any) => ({
            ...prev,
            properties: { 
              ...prev.properties, [newKey]: propertyDef ,
              [descKey]: {        
                title   : `${payload.label} Description`,
                type    : 'string',
                format  : 'textarea',
                maxLength: 5000
              }

            }
          }));
          setLocalKeys(prev => [...prev, newKey]);
          setFormData(prev => ({ ...prev, [newKey]: initialValue,[descKey] : descValue }));
          setShowCustomFieldDialog(false);
        }}

      />

    </div>
  );
};

export default RenderCard;
