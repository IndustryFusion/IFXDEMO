
import React, { useMemo } from 'react';
import RenderCard                       from '@/components/render-field/render-card';
import type { MachineModelSectionProps } from './types';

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
  const props   = schema.properties || {};
  const allKeys = Object.keys(props);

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


  const protocolKey = ['asset_communication_protocol'];


  const connectivityKeys = useMemo(
    () =>
      allKeys.filter(key => {
        const p = props[key];
        return (
          p.segment === 'connectivity' &&
          key !== 'asset_communication_protocol' 
        );
      }),
    [allKeys, props]
  );
console.log("connectivityKeys",connectivityKeys)
  
  const authMethod: string = formData['auth_method'];
  const authKeys = useMemo(
    () =>
      authMethod
        ? allKeys.filter(key => {
            const sel = props[key].enumSelect;
            return Array.isArray(sel) && sel.includes(authMethod);
          })
        : [],
    [allKeys, props, authMethod]
  );


  const rawProtocol = formData['asset_communication_protocol'];
  const commProtocol: string | undefined = Array.isArray(rawProtocol)
    ? rawProtocol[0]
    : rawProtocol;
  const protocolKeys = useMemo(
    () =>
      commProtocol
        ? allKeys.filter(key => {
            const sel = props[key].enumSelect;
            return Array.isArray(sel) && sel.includes(commProtocol);
          })
        : [],
    [allKeys, props, commProtocol]
  );
  const protocolTitle = commProtocol
    ? `${commProtocol.replace(/-/g, ' ').toUpperCase()} Settings`
    : '';

  return (
    <div className="section-wrapper">
      <h2 className="section-title">Connectivity</h2>


      <RenderCard
        title="Connectivity Protocol"
        keys={protocolKey}
        {...shared}
      />


      <RenderCard
        title="Connectivity Settings"
        keys={connectivityKeys}
        {...shared}
      />

   
      {authMethod && authKeys.length > 0 && (
        <RenderCard
          title={`Authentication: ${authMethod}`}
          keys={authKeys}
          {...shared}
        />
      )}


      {commProtocol && protocolKeys.length > 0 && (
        <RenderCard
          title={protocolTitle}
          keys={protocolKeys}
          {...shared}
        />
      )}
    </div>
  );
};
