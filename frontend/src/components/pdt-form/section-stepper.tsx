import React from 'react';
import RenderCard from '@/components/render-field/render-card';

const StepperSection: React.FC<any> = ({
  stepIndex,
  activeIndex,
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
  defaultExpanded,
  setAllComponentStatus,
}) => {
  if (stepIndex !== activeIndex) return null;

  return (
    <div className="stepper-section">
      <h2>{title}</h2>
      <RenderCard
        title={title}
        keys={keys}
        schema={schema}
        formData={formData}
        setFormData={setFormData}
        focusedFields={focusedFields}
        setFocusedFields={setFocusedFields}
        fileUploadKey={fileUploadKey}
        setFileLoading={setFileLoading}
        fileLoading={fileLoading}
        API_URL={API_URL}
        toast={toast}
        assetCategory={assetCategory}
        defaultExpanded={defaultExpanded}
        setAllComponentStatus={setAllComponentStatus}
      />
    </div>
  );
};

export default StepperSection;
