import React, { useMemo } from 'react';
import RenderCard from '@/components/render-field/render-card';
import type { MachineModelSectionProps } from './types';
import "@/styles/pdt-form/connectivity-section.css"
import { Checkbox } from 'primereact/checkbox';
import { Tooltip } from 'primereact/tooltip';
type Props = MachineModelSectionProps & { source?: string };
export const ConnectivitySection: React.FC<Props> = ({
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
  source
}) => {
  const props = schema.properties || {};
  const allKeys = Object.keys(props);
  const editable =source === 'fromPDT'? !!formData.__useDifferentConnectivity : true;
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
    () => {
           const base = authKeys.length
              ? [...baseConnectivityKeys, ...authKeys]
             : baseConnectivityKeys;
            return source == 'fromPDT'
              ? ['asset_communication_protocol', ...base]
              : base;
          },
         [baseConnectivityKeys, authKeys, source]
  );
  console.log("combinedKeys", combinedKeys)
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
      {source !== 'fromPDT' && (
        <RenderCard title="" keys={protocolKey} schema={schema} {...shared} />
      )}
      {source === 'fromPDT' && (
        <div className="connectivity-toggle-box">
          <div className="toggle-left">
            <span className="toggle-question">
              Does this Product use different Connectivity Settings?
              <span className='global-required-asterisk'>*</span>
            </span>
            <img
              src="/button_icons/information-circle-grey.svg"
              alt="Info"
              className="toggle-info-icon"
              data-pr-tooltip="If you tick ‘Yes’, you will see the new comm‐protocol fields below."
            />
            <Tooltip
              target=".toggle-info-icon"
              position="right"
            />
          </div>

          <div className="toggle-right">
            <Checkbox
              inputId="toggle-connectivity-edit"
              className="ifx-checkbox"
              checked={editable}
              onChange={e => {
                const next = e.checked as boolean;
                setFormData(prev => ({ ...prev, __useDifferentConnectivity: next }));
              }}
            />
            <label htmlFor="toggle-connectivity-edit" className="toggle-help-text">
               IF Yes choose the new connectivity settings and provide the new datapoints in Live Data section
            </label>
          </div>
        </div>
      )}
      {source === 'fromPDT' && (
          <div className="info-text">
  
          <label htmlFor="info-text-edit" className="info-text-edit">
              IF Yes choose the new connectivity settings and provide the new datapoints in Live Data section
          </label>
        
        </div>
      )}
      <div className="connectivity-setting">
      <div className={editable ? '' : 'connectivity-disabled'}>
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
          <div className={editable ? '' : 'connectivity-disabled'}>
            <RenderCard
              title=""
              keys={keys}
              schema={localSchema}
              {...shared}
            />
            </div>
          </div>
        )
      })}
       
    </div>
  );
};