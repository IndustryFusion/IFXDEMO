import React, { useMemo } from 'react';
import RenderCard from '@/components/render-field/render-card';
import type { MachineModelSectionProps } from './types';
import { useTranslation } from "next-i18next";


export const OperationalSection: React.FC<MachineModelSectionProps> = ({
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

  const operationParameter = useMemo(
    () =>
      allKeys.filter(
        key =>
          props[key]?.segment === 'parameter' &&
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
      {operationParameter.length > 0 && (
        <>
          {/* <div className="relationships-header-wrapper">
            <p className="section-title-relationships">Operating Conditions</p>
            <span className="global-required-asterisk">*</span>
            <img
              src="/button_icons/alert-circle-orange.svg"
              alt="Verified"
              className="checkmark-icon"
            />
          </div> */}
          <RenderCard title={t("view-pdt-title.operational_parameter")} keys={operationParameter} {...shared} />
        </>
      )}
    </div>
  );
};
