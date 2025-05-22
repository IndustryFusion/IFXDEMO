import React, { useMemo } from 'react';
import RenderCard from '@/components/render-field/render-card';
import type { MachineModelSectionProps } from './types';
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

  const segregated: string[] = [];

  const props   = schema.properties ?? {};
  const allKeys = Object.keys(props);


  const summaryKeys = useMemo(
    () =>
      allKeys.filter(
        (k) =>
          props[k]?.segment === 'identification' &&
          props[k]?.model === true &&
          !props[k]?.readOnly &&
          !k.includes('asset_serial_number') &&
          !segregated.includes(k),
      ),
    [allKeys, props],
  );

  const modelKeys = useMemo(
    () =>
      allKeys.filter(
        (k) =>
          props[k]?.segment === 'model' &&
          props[k]?.model === true &&
          !props[k]?.readOnly &&
          !segregated.includes(k),
      ),
    [allKeys, props],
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

      <h2 className="summary-header">
        Summary
        <img
          src="/button_icons/checkmark-circle-02.svg"
          alt="verified"
          className="summary-header-icon ml-2"
        />
      </h2>


      <RenderCard title="" keys={summaryKeys} {...shared} />

      <div className="save-custom-row">
        <span className="pill small">Custom</span>
        <span className="save-label">
          Save custom fields for future Process Data Twins?
        </span>

        <div className="radio-pair">
          <label>
            <input
              type="radio"
              name="saveCustom"
              value="yes"
              checked={formData.saveCustom === 'yes'}
              onChange={() =>
                setFormData((prev) => ({ ...prev, saveCustom: 'yes' }))
              }
            />
            <span>Yes</span>
          </label>

          <label>
            <input
              type="radio"
              name="saveCustom"
              value="no"
              checked={formData.saveCustom === 'no'}
              onChange={() =>
                setFormData((prev) => ({ ...prev, saveCustom: 'no' }))
              }
            />
            <span>No</span>
          </label>
        </div>
      </div>
    </div>
  );
};
