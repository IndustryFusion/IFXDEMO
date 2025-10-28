import React, { useMemo } from 'react';
import RenderCard from '@/components/render-field/render-card';
import type { MachineModelSectionProps } from './types';
import "@/styles/pdt-form/connectivity-section.css"
import { useTranslation } from "next-i18next";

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
  xanaFormData
}) => {
  const props = schema.properties || {};
  const allKeys = Object.keys(props);
  const { t } = useTranslation(["overview", "button"]);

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
    templates,
    xanaFormData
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
    () => {
           const base = authKeys.length
              ? [...baseConnectivityKeys, ...authKeys]
             : baseConnectivityKeys;
            return  base;
          },
         [baseConnectivityKeys, authKeys]
  );

  const combinedSchema = useMemo(
    () => ({
      ...schema,
      properties: combinedKeys.reduce(
        (acc, key) => ({ ...acc, [key]: props[key] }),
        {} as typeof props
      ),
    }),
    [schema, props, combinedKeys]
  );

  // Multiple protocol-specific cards
  const protoRaw = formData['asset_communication_protocol'];
  const protoArray = Array.isArray(protoRaw) ? protoRaw : protoRaw ? [protoRaw] : [];

  return (
    <div className="section-wrapper">

      {/* Protocol selector */}
      <RenderCard title="" keys={protocolKey} schema={schema} {...shared} />
      <div className="connectivity-setting">
        {/* Base + auth method fields */}
        <RenderCard
          key={combinedKeys.join(',')}
          title={t("view-pdt-title.connectivity_setting")}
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
          <RenderCard
            title={`${headerLabel} Settings`}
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