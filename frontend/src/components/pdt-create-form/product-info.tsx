
import React, { useMemo } from 'react';
import RenderCard from '@/components/render-field/render-card';
import type { MachineModelSectionProps } from '../pdt-form/types';
import "@/styles/pdt-form/machine-model-section.css"

import ProductModelSection from './product-form-model';
export const ProductInfoSection: React.FC<MachineModelSectionProps> = ({
  schema,
  formData,
  setSchema,
  setFormData,
  focusedFields,
  setFocusedFields,
  fileUploadKey,
  setFileLoading,
  fileLoading,
  API_URL,
  toast,
  assetCategory,
  setAllComponentStatus,
  templates,
  jumpToTemplateDropdown = () => {}
}) => {

  const props = schema.properties || {};
  const allKeys = Object.keys(props);

  const [showModelSelector, setShowModelSelector] = React.useState(false);
  
  const productInfo = useMemo(
    () =>
      allKeys.filter(key => {
        const prop = props[key];
        return (
          prop?.model === false &&               
          !['realtime', 'connectivity', 'component'].includes(prop.segment) && 
          !prop.readOnly                 
        );
      }),
    [allKeys, props],
  );
  function getDefaultTranslation(
    translations?: Record<string, { value: string; default?: boolean }>
  ): string | undefined {
    if (!translations) return undefined;
    for (const obj of Object.values(translations)) {
      if (obj?.default) return obj.value;
    }
    return Object.values(translations)[0]?.value;
  }
  
  

  
  const modelSectionProps = {

    imageUrl:    formData.brand_image === "NULL" ? undefined : formData.brand_image,
    modelType:   formData.brand === "NULL" ? undefined : formData.brand,
    productName: formData.product_name_translations ? getDefaultTranslation(
                  formData.product_name_translations as
                    | Record<string, { value: string; default?: boolean }>
                    | undefined
                ) : formData.product_name,
  
    brandOwner:  formData.brand_owner ? undefined : formData.brand_owner,
    isComplete:  (formData.asset_status as string | undefined) === 'complete',
    formData: formData,
    templateProperties: schema.properties,
    onChange: () => {
      setShowModelSelector(true);        
        jumpToTemplateDropdown();          
      },
  };
  const hasModelObject =!!modelSectionProps.productName

  const shared = {
    schema,
    setSchema,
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
    defaultExpanded: true,
    setAllComponentStatus,
    templates
  } as const;


  return (
    <div className="section-wrapper">
      {productInfo.length > 0 && (
        <RenderCard title="Product Info" keys={productInfo} {...shared} />
      )}
      {hasModelObject && (
        <ProductModelSection {...modelSectionProps} {...shared} />
      )}

    </div>
  );

};
