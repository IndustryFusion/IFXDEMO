import React, { useMemo } from 'react';
import RenderCard from '@/components/render-field/render-card';
import type { MachineModelSectionProps } from './types';
import "@/styles/pdt-form/review-section.css"
type RadioProps = {
  id: string;
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  label: string;
};

const CustomRadio: React.FC<RadioProps> = ({
  id,
  name,
  value,
  checked,
  onChange,
  label,
}) => (
  <div className="custom-radio-wrapper" onClick={() => onChange(value)}>
    <input
      id={id}
      name={name}
      type="radio"
      className="custom-radio-hidden"
      checked={checked}
      onChange={() => onChange(value)}
    />
    <span className={`type-radio ${checked ? 'checked' : ''}`} />
    <label htmlFor={id}>{label}</label>
  </div>
);
// ──────────────────────────────────────────────────────────────────

export const ReviewSection: React.FC<MachineModelSectionProps> = ({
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
  setAllComponentStatus,
  templates,
}) => {
  const propsMap = schema.properties ?? {};
  const allKeys  = Object.keys(propsMap);


  const summaryKeys = useMemo(
    () =>
      ['product_name', 'asset_communication_protocol', 'stock_keeping_unit'].filter(
        k => allKeys.includes(k)
      ),
    [allKeys]
  );

  const shared = {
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
    defaultExpanded: true,
    setAllComponentStatus,
    templates,
  } as const;

  return (
    <div className="section-wrapper">
      <h2 className="summary-header m-0 -mb-2">
        Summary
        <img
          src="/button_icons/checkmark-circle-02.svg"
          alt="verified"
          className="summary-header-icon ml-2"
        />
      </h2>

      <RenderCard title="" keys={summaryKeys} {...shared} />
    
    </div>
  );
};
