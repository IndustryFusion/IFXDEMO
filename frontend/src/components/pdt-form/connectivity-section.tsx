import React, { useMemo } from 'react';
import RenderCard from '@/components/render-field/render-card';
import type { MachineModelSectionProps } from './types';
import "@/styles/pdt-form/connectivity-section.css"

export const ConnectivitySection: React.FC<MachineModelSectionProps> = ({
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
}) => {
  const props = schema.properties || {};
  const allKeys = Object.keys(props);

  const shared = {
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
    defaultExpanded: true,
    setAllComponentStatus,
    templates
  } as const;


  const protocolKey = ['asset_communication_protocol'];


  const baseConnectivityKeys = useMemo(
    () => allKeys.filter(key => {
      const p = props[key];
      return (
        p.segment === 'connectivity' &&
        key !== 'asset_communication_protocol' &&
        (!Array.isArray(p.enumSelect) || p.enumSelect.length === 0)
      );
    }),
    [allKeys, props]
  );


  const authRaw = formData['auth_method'];
  const authMethod = Array.isArray(authRaw) ? authRaw[0] : authRaw;
  const authKeys = useMemo(() => {
    if (!authMethod || authMethod === 'None') return [];
    return allKeys.filter(key => Array.isArray(props[key].enumSelect) && props[key].enumSelect.includes(authMethod));
  }, [allKeys, props, authMethod]);

  // Combined connectivity + auth
  const combinedKeys = useMemo(
    () => (authKeys.length ? [...baseConnectivityKeys, ...authKeys] : baseConnectivityKeys),
    [baseConnectivityKeys, authKeys]
  )

  const combinedSchema = useMemo(() => ({
    properties: combinedKeys.reduce((acc, key) => ({ ...acc, [key]: props[key] }), {} as typeof props),
  }), [schema, props, combinedKeys]);

  // Multiple protocol-specific cards
  const protoRaw = formData['asset_communication_protocol'];
  const protoArray = Array.isArray(protoRaw) ? protoRaw : protoRaw ? [protoRaw] : [];

  return (
    <div className="section-wrapper">

      {/* Protocol selector */}

      <RenderCard title="" keys={protocolKey} schema={schema} {...shared} />

      <div className="connectivity-setting">
        {/* <div className="connectivity-setting-header">
          <h2 className="section-title">
            Connectivity Setting
            <img
              src="/button_icons/checkmark-circle-02.svg"
              alt="Verified"
              className="checkmark-icon-coonectivity"
            />
          </h2>
        </div> */} 
        {/* Base + auth method fields */}
        <RenderCard
          key={combinedKeys.join(',')}
          title="Connectivity Setting"
          keys={combinedKeys}
          schema={combinedSchema}
          {...shared}
        />
      </div>
      {/* Render one settings card per selected protocol */}
      {protoArray.map(protocol => {
        const keys = allKeys.filter(key => {
          const sel = props[key].enumSelect;
          return Array.isArray(sel) && (sel as string[]).includes(protocol);
        });
        if (!keys.length) return null;
        const localSchema = {
          ...schema,
          properties: keys.reduce((acc, key) => ({ ...acc, [key]: props[key] }), {} as typeof props),
        };
        const headerLabel = protocol.replace(/-/g, ' ').toUpperCase();
        return (
          <div key={protocol} className="protocol-section">
          <h3 className="section-subtitle">
            {headerLabel} Settings
            <img
              src="/button_icons/alert-circle.svg"
              alt=""
              className="connectivity-alert-circle"
            />
          </h3>
          <RenderCard
            title=""
            keys={keys}
            schema={localSchema}
            {...shared}
          />
          </div>
        )
      })}
       
    </div>
  );
};