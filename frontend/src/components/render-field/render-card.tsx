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
import { createModelCustomProperties, updateCustomProperties, deleteCustomProperties, createAssetCustomProperties, updateAssetCustomProperties, deleteAssetCustomProperties } from '@/utility/templates';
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
  setAllComponentStatus?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  sectionRef?: React.RefObject<HTMLDivElement>; 
  templates: any;
  setSchema: Dispatch<SetStateAction<Schema>>;
  xanaFormData: Record<string,any>;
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
  enumeration?: Record<string,any>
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
  setAllComponentStatus,
  templates,
  setSchema,
  xanaFormData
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
  const { tag } = router.query;
  const lastStatusRef = React.useRef<"complete" | "inComplete" | null>(null);

  useEffect(() => {
    const count = keys.reduce((acc, key) => {
      const value = formData[key];
  
      if (
        value &&
        !(typeof value === "string" && value === "NULL") &&
        !(Array.isArray(value) && !value.length) &&
        !(
          typeof value === "object" &&
          Object.values(value).some(
            (item) => typeof item === "object" && item.default === true && item.value === ""
          )
        )
      ) {
        return acc + 1; // Only count valid values
      }
      return acc;
    }, 0);

    let filteredKeys = keys;
    if (formData.batch_type === "Batch with Group") {
      filteredKeys = keys.filter((key:string) => !batchWithGroupExcludedKeys.includes(key));
    }else if(formData.batch_type === "Batch with Serial Number"){
      filteredKeys = keys.filter((key:string) => !batchWithSerialNumberExcludedKeys.includes(key));
    }else if(formData.batch_type === "Batch without Serial Number"){
      filteredKeys = keys.filter((key:string) => !batchWithoutSerialNumberExcludedKeys.includes(key));
    }else if(formData.batch_type === "NULL" || formData.batch_type === ""|| !formData.batch_type ){
      filteredKeys = keys.filter((key:string) => !batchTypeNullExcludedKeys.includes(key));
    }
    
    const newComponentStatus: "complete" | "inComplete" = count > 0 && count === filteredKeys.length ? "complete" : "inComplete"

    if (lastStatusRef.current !== newComponentStatus && setAllComponentStatus) {
      lastStatusRef.current = newComponentStatus;         
      setAllComponentStatus((p) => ({ ...p, [title]: newComponentStatus }));
    }
  }, [keys, formData]);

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

  const handleCustomPropertySave = async (payload: Record<string, any>, newKey: string) => {
    try {
      const companyData = await getAccessGroup();
      type TranslationType = { default: boolean; value: string };
      const productName = typeof formData.product_name === "object"
      ? (Object.values(formData.product_name) as TranslationType[]).find(t => t.default)?.value
      : formData.product_name;

      const customPropertyData = {
        company_ifric_id: companyData.company_ifric_id,
        product_type: schema["$id"],
        template_id: schema["$id"],
        apply_to_template: true,
        model_name: (router.pathname.includes("create-pdt") || router.pathname.includes("asset")) ? productName : "NULL",
        properties: ""
      }
      

      // set segment value
      let segment = "";
      switch(title) {
        case "Basic Info": 
        case "Product Info": 
          segment = "identification";
          break;
        case "Model Description":
          segment = "model";
          break;
        case "Resource and Documentation":
          segment = "resource";
          break;
        case "Safety and Usage Instruction": 
          segment = "instruction";
          break;
        case "Operational Parameter": 
          segment = "parameter";
          break;
        case "Connectivity Setting":
        case "Communication Protocol": 
        case "Connectivity":
          segment = "connectivity";
          break;
        case "Live Data": 
          segment = "realtime"; 
          break;
      }
      const key = payload.label.split(" ").map((w: string) => w.charAt(0).toLowerCase() + w.slice(1)).join("_")
      const properties: Record<string, PropertiesType> = {
        [newKey]: {
          segment,
          model: (!router.pathname.includes("create-pdt") && !router.pathname.includes("asset")) ? true : false,
          owner_ref: "manufacturer",
          title: payload.label.split(" ").map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
          description: payload.labelDescription,
          type: "",
          isCustom: true,
        }
      };
      switch (payload.type) {
        case 'numeric':
          properties[newKey].type = "number";
          properties[newKey].unit = payload.numeric.unit;
          break;
        case 'text':
          properties[newKey].type = "string";
          properties[newKey].format = 'textarea';
          properties[newKey].maxLength = payload.maxLength;
          properties[newKey].translation = true;
          break;
        case 'string':
          properties[newKey].type = "string";
          break;
        case 'datetime':
          properties[newKey].type = "date";
          break;
        case 'boolean':
          properties[newKey].type = "boolean";
          properties[newKey].enum = ['True', 'False']
          break;
        case 'attachments':
          properties[newKey].type = "object";
          properties[newKey].contentEncoding = "base64";
          properties[newKey].contentMediaType = payload.contentMediaType
          properties[newKey].enum = [];
          break;
        case 'enum':
          properties[newKey].type = payload.enumeration.mode === "multi" ? "array" : payload.enumeration.dataType === 'numeric' ? 'number' : 'string';
          properties[newKey].enum = payload.enumeration.options;
          properties[newKey].enumeration = payload.enumeration;
          break;
      }
      
      customPropertyData.properties = JSON.stringify(properties);
      if(router.pathname.includes("create-pdt") || router.pathname.includes("asset")) {
        await createAssetCustomProperties(customPropertyData, productName);
      } else {
        await createModelCustomProperties(customPropertyData);
      }
      return properties;
    } catch(error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'Custom Property save failed',
      });
    }
  }
  const handleEditCustom = (fieldKey: string) => {
    const prop = localSchema.properties[fieldKey];
    setShowCustomFieldDialog(true);                
    setEditing({ key: fieldKey, prop });           
  };
  
  const handleDeleteCustom = async (fieldKey: string) => {
    try {
      const companyData = await getAccessGroup();
      if(router.pathname.includes("create-pdt") || router.pathname.includes("asset")) {
        type TranslationType = { default: boolean; value: string };
        const productName = typeof formData.product_name === "object"
        ? (Object.values(formData.product_name) as TranslationType[]).find(t => t.default)?.value
        : formData.product_name;
        await deleteAssetCustomProperties(companyData.company_ifric_id, schema["$id"], fieldKey, productName);
      } else {
        await deleteCustomProperties(companyData.company_ifric_id, schema["$id"], fieldKey);
      }
      
      setLocalSchema(prev => {
        const propertiesCopy = { ...(prev.properties || {}) };
        delete propertiesCopy[fieldKey];
        return {
          ...prev,
          properties: {
            ...propertiesCopy
          }
        };
      });
      setSchema(prev => {
        const propertiesCopy = { ...(prev.properties || {}) };
        delete propertiesCopy[fieldKey];
        return {
          ...prev,
          properties: {
            ...propertiesCopy
          }
        };
      });
      setLocalKeys((prev) => {
        return prev.filter(value => value !== fieldKey)
      })
      setFormData(prev => {
        const updated = { ...prev };
        delete updated?.[fieldKey];
        return updated;
      });
    } catch(error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'Custom Property delete failed',
      });
    }
  };

  const handleUpdateCustom = async (fieldKey: string, updatedData: Record<string,any>) => {
    try {
      const companyData = await getAccessGroup();
      if(router.pathname.includes("create-pdt") || router.pathname.includes("asset")) {
        type TranslationType = { default: boolean; value: string };
        const productName = typeof formData.product_name === "object"
        ? (Object.values(formData.product_name) as TranslationType[]).find(t => t.default)?.value
        : formData.product_name;
        await updateAssetCustomProperties(companyData.company_ifric_id, schema["$id"], fieldKey, updatedData, productName);
      } else {
        await updateCustomProperties(companyData.company_ifric_id, schema["$id"], fieldKey, updatedData);
      }
      
      setLocalSchema(prev => {
        const propertiesCopy = { ...(prev.properties || {}) };
        if(propertiesCopy[fieldKey]) {
          delete propertiesCopy[fieldKey];
        }
        return {
          ...prev,
          properties: {
            ...propertiesCopy,
            ...updatedData
          }
        };
      });
      setSchema(prev => {
        const propertiesCopy = { ...(prev.properties || {}) };
        if(propertiesCopy[fieldKey]) {
          delete propertiesCopy[fieldKey];
        }
        return {
          ...prev,
          properties: {
            ...propertiesCopy,
            ...updatedData
          }
        };
      })
    } catch(error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'Custom Property update failed',
      });
    }
  };

  return (
    <div className="custom-card-wrapper" ref={sectionRef}>
      {/* Only show header if title exists */}
      {title && (
        <div className="custom-card-header" >
          <div className="custom-header-content">
          <div className="custom-card-title-wrapper">
            <h3 className="custom-card-title">{title}</h3>
            { lastStatusRef.current === "complete" ? 
              <img
                src="/button_icons/checkmark-circle-02.svg"
                alt="Verified"
                className="checkmark-icon"
              />
              :
              <img
                src="/button_icons/alert-circle-orange.svg"
                alt="Verified"
                className="checkmark-icon"
              />
            }
          </div>
          {!router.pathname.includes("view") && !(title === "Product Info" && tag && tag === "External") &&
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
                <span>{t("overview:add_custom_field")}</span>
              </Button>
            </div>
          }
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
                  onEdit={handleEditCustom}
                  onDelete={handleDeleteCustom}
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
                  isReadOnly={(title === "Product Info" && tag && tag === "External")}
                  xanaFormData={xanaFormData}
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
        onHide={() => { setShowCustomFieldDialog(false); setEditing(null); }}
        initialData={editing ?? undefined}   
        onSave={async (payload, mode) => {
          const result = buildCustomProperty(payload);
          if (!Array.isArray(result) || result.length !== 2) return;
          const [propertyDef, initialValue] = result;
          

          const isEdit = mode === 'edit';
          const key    = isEdit
             ? editing!.key
             : makeUniqueKey(payload.label ?? 'custom_field', localSchema.properties);
    
          if (isEdit) {
            const data = localSchema.properties[key];
            const rawLabel = payload.label ?? 'custom_field';
            const base = String(rawLabel)
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '_')
              .replace(/^_|_$/g, '');
            if(base !== key) {
              const newKey = makeUniqueKey(payload.label ?? 'custom_field', localSchema.properties);
              const newData = { [newKey]: { segment: data.segment, model: data.model, isCustom: data.isCustom, owner_ref: data.owner_ref, ...propertyDef} }
              await handleUpdateCustom(key, newData);
              setLocalKeys((prev) => {
                const filteredKeys = prev.filter(value => value !== key);
                return [...filteredKeys, newKey];
              })
            } else {
              const newData = { [key]: { segment: data.segment, model: data.model, isCustom: data.isCustom, owner_ref: data.owner_ref, ...propertyDef} }
              await handleUpdateCustom(key, newData);
            }
          } else {
            const response = await handleCustomPropertySave(payload, key);
            setLocalKeys(k => [...k, key]);
            setLocalSchema((prev:any) => ({
              ...prev,
              properties: { ...prev.properties, ...response }
            }));
            setSchema((prev:any) => ({
              ...prev,
              properties: { ...prev.properties, ...response }
            }));
          }
          setShowCustomFieldDialog(false);
          setEditing(null);
        }}

      />

    </div>
  );
};

export default RenderCard;
