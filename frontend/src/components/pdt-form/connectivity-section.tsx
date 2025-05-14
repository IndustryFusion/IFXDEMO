
import React, { useMemo } from 'react';
import RenderCard from '@/components/render-field/render-card';
import type { MachineModelSectionProps } from './types';
////sample copy pasted data from machine-model
export const ConnectivitySection: React.FC<MachineModelSectionProps> = ({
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
}) => {
  const segregatedFieldKeys: string[] = []; 
  const props = schema.properties || {};
  const allKeys = Object.keys(props);

  /* ────────────── key buckets ────────────── */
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
  } as const;

  return (
    <div className="section-wrapper">
      <h2 className="section-title">Connectivity</h2>

      {/* Identification */}
      <RenderCard title="Machine Model"      keys={iffKeys}              {...shared} />

      {/* Model description */}
      {modelDescriptionFields.length > 0 && (
        <RenderCard title="Model Description" keys={modelDescriptionFields} {...shared} />
      )}

      {/* Resource */}
      {resourceFields.length > 0 && (
        <RenderCard title="Resource"          keys={resourceFields}       {...shared} />
      )}

      {/* Instructions */}
      {instructionFields.length > 0 && (
        <RenderCard title="Instructions"      keys={instructionFields}    {...shared} />
      )}
    </div>
  );
};
