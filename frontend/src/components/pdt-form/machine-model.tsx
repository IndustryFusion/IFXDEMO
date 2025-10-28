
import React, { useMemo } from 'react';
import RenderCard from '@/components/render-field/render-card';
import type { MachineModelSectionProps } from './types';
import "@/styles/pdt-form/machine-model-section.css"
import { useTranslation } from "next-i18next";
export const MachineModelSection: React.FC<MachineModelSectionProps> = ({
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
  setAllComponentStatus,
  templates,
  xanaFormData
}) => {
  const segregatedFieldKeys: string[] = []; 
  const props = schema.properties || {};
  const allKeys = Object.keys(props);
  const { t } = useTranslation(["overview", "button"]);


  const iffKeys = useMemo(
    () =>
      allKeys.filter(
        key =>
          props[key]?.segment === 'identification' &&
          props[key]?.model === true &&
          !props[key]?.readOnly &&
          !key.includes('asset_serial_number') &&
          !segregatedFieldKeys.includes(key),
      ),
    [allKeys, props],
  );

  const modelDescriptionFields = useMemo(
    () =>
      allKeys.filter(
        key =>
          props[key]?.segment === 'model' &&
          props[key]?.model === true &&
          !props[key]?.readOnly &&
          !segregatedFieldKeys.includes(key),
      ),
    [allKeys, props],
  );

  const resourceFields = useMemo(
    () =>
      allKeys.filter(
        key =>
          props[key]?.segment === 'resource' &&
          props[key]?.model === true &&
          !props[key]?.readOnly &&
          !segregatedFieldKeys.includes(key),
      ),
    [allKeys, props],
  );

  const instructionFields = useMemo(
    () =>
      allKeys.filter(
        key =>
          props[key]?.segment === 'instruction' &&
          props[key]?.model === true &&
          !props[key]?.readOnly &&
          !segregatedFieldKeys.includes(key),
      ),
    [allKeys, props],
  );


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
    templates,
    xanaFormData
  } as const;


  return (
    <div className="section-wrapper">
      {iffKeys.length > 0 && (
        <RenderCard  title={t("view-pdt-title.basic_info")} keys={iffKeys} {...shared} />
      )}

      {modelDescriptionFields.length > 0 && (
        <RenderCard
          title={t("view-pdt-title.model_description_title")}
          keys={modelDescriptionFields}
          {...shared}
        />
      )}

      {resourceFields.length > 0 && (
        <RenderCard
          title={t("view-pdt-title.resource_docx")}
          keys={resourceFields}
          {...shared}
        />
      )}

      {instructionFields.length > 0 && (
        <RenderCard
          title={t("view-pdt-title.safety_instruction")}
          keys={instructionFields}
          {...shared}
        />
      )}
    </div>
  );

};
