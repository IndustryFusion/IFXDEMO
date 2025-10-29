import React, { useEffect, useMemo, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Tooltip } from 'primereact/tooltip';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import * as SafeUnits from 'safe-units';
import Quill from 'quill'; 
import 'quill/dist/quill.snow.css';              
import { Dialog } from 'primereact/dialog';
import "@/styles/pdt-form/live-data-section.css";
import AddCustomDataPointDialog from './live-data-add-data-point';
import { getAccessGroup } from "@/utility/indexed-db";
import { createModelCustomProperties, updateCustomProperties, deleteCustomProperties } from '@/utility/templates';
import { PropertiesType } from '../render-field/render-card';
import { useRouter } from "next/router";
import { flushSync } from 'react-dom';
import Image from 'next/image';
import { Panel } from 'primereact/panel';
type SingleRow = { spType: string; spIndex: string; spText: string };
type MultiRow  = { label: string; value: string };

const SAFE_UNIT_SYMBOLS: string[] = (() => {
  const symbols = new Set<string>();
  const collect = (obj: unknown): void => {
    Object.values(obj as Record<string, unknown>).forEach(v => {
      if (v && typeof v === 'object') {
        if ('symbol' in v && typeof (v as any).symbol === 'string') {
          symbols.add((v as any).symbol);
        } else {
          collect(v);
        }
      }
    });
  };
  collect(SafeUnits);
  return Array.from(symbols).sort();
})();

const FUNCTION_TOPICS = [
  { key: 'Eqaas', label: 'Eqaas' },
  { key: 'Production Sharing', label: 'Production Sharing' },
  { key: 'Predictive Maintenance', label: 'Predictive Maintenance' }
] as const;

const DATA_TYPE_OPTIONS = [
  { label: 'Literal', value: 'literal' },
  { label: 'Array', value: 'array' },
  { label: 'JSON', value: 'json' },
  { label: 'Binary', value: 'binary' }
];

function bindingMeta(protocol?: string | string[]) {
  const protoVal = Array.isArray(protocol) ? protocol[0] : protocol;
  const proto = typeof protoVal === 'string' ? protoVal : '';

  switch (proto.toLowerCase()) {
    case 'opc-ua': return { header: 'Node ID', tip: 'e.g. ns=2;s=Device/Status/Speed' };
    case 'mqtt':   return { header: 'Topic', tip: 'e.g. plant1/boiler1/pressure' };
    case 'modbus': return { header: 'Register Address', tip: 'e.g. 40001 or [FC=3, Addr=100]' };
    case 'http':   return { header: 'Data Point Path', tip: 'e.g. GET /api/status?id=1' };
    default:       return { header: 'Data Point Path', tip: 'Choose connectivity protocol first' };
  }
}

interface LiveDataSectionProps {
  schema: any;
  setSchema: any;
  formData: Record<string, any>;
  setFormData: (v: React.SetStateAction<Record<string, any>>) => void;
  toast: any;
  templates: Record<string, any>[];
  setAllComponentStatus: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}

export interface LiveDataSectionHandle {
  saveCustomData: () => Promise<void>;
}

const LiveDataSection = forwardRef<LiveDataSectionHandle, LiveDataSectionProps>(({ schema, setSchema, formData, setFormData, toast, templates, setAllComponentStatus }, ref) => {
  const [customProps, setCustomProps] = useState<Record<string, any>>({});
  const [props, setProps] = useState<Record<string,any>>({});
  const allKeys = Object.keys(props);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editCustomRow, setEditCustomRow] = useState<{
    topic: string;
    key:   string;
  } | null>(null);
  const [initialData, setInitialData]     = useState<{
    dataName: string;
    dataType: string|null;
    dataDescription: string;
    singleRows: SingleRow[];
    multiRows: MultiRow[];
    accuracy: number;
    unit: string|null;
    defaultModelValue: string;
  } | null>(null);
  const [editKey, setEditKey]     = useState<string | null>(null);
  const [editHtml, setEditHtml]   = useState<string>('');
  const quillContainerRef = useRef<HTMLDivElement | null>(null);
  const quillInstanceRef  = useRef<Quill | null>(null);
  const [addDlgVisible, setAddDlgVisible] = useState(false);
  const [dlgTopic,       setDlgTopic]     = useState<string | null>(null);
  const router = useRouter(); 
  const readOnly = router.asPath.includes('view');
  const lastStatusRef = React.useRef<"complete" | "inComplete" | null>(null);
  const [accordionStates, setAccordionStates] = useState<{ [key: string]: boolean }>({});


  useImperativeHandle(ref, () => ({
    saveCustomData: async () => {
    }
  }));

  const checkBindingPointValue = (bindingPoint: string | Record<string,any> | Record<string,any>[]) => {
    if(Array.isArray(bindingPoint)) {
      return bindingPoint.some((value) => value.state === '' || value.path === '');
    } else if(typeof bindingPoint === "object") {
      return bindingPoint.state === '' || bindingPoint.path === '';
    } else {
      return bindingPoint === "null" || bindingPoint === '';
    }
  }

  useEffect(() => {
    if(allKeys) {
      const keys = allKeys.filter(isVisibleRow);
      const count = keys.reduce((acc, key) => {
        const value = formData[key];
        if (
          value &&
          !(typeof value === "string" && value === "NULL") &&
          !(Array.isArray(value) && !value.length) &&
          !(
            typeof value === "object" && value.bindingPoint && checkBindingPointValue(value.bindingPoint)
          )
        ) {
          return acc + 1; // Only count valid values
        }
        return acc;
      }, 0);
      const newComponentStatus: "complete" | "inComplete" = count > 0 && count === keys.length ? "complete" : "inComplete"
    
      if (lastStatusRef.current !== newComponentStatus && setAllComponentStatus) {
        lastStatusRef.current = newComponentStatus;         
        setAllComponentStatus((p) => ({ ...p, "Live Data": newComponentStatus }));
      }
    }
    
  }, [allKeys, formData]);
 
  useEffect(() => {
    // if(Object.keys(props).length === 0) {
    //   setProps({ ...(schema?.properties ?? {}), ...customProps });
    // } else {
    //   setProps((prev) => ({ ...prev, ...customProps }));
    // }
    setProps({ ...(schema?.properties ?? {}), ...customProps });
  },[schema, customProps])

  const onOpenEditor = (topic: string, key: string) => {
    setEditKey(`${topic}::${key}`);                
    const current = formData?.[key]?.customConfig ?? '';
    setEditHtml(current);
    setEditorOpen(true);
  };
  const onClickAdd = (topic: string) => {
    setEditCustomRow(null);
    setInitialData(null);
    setDlgTopic(topic);
    setAddDlgVisible(true);
  };
  const onClickEdit = (topic: string, key: string) => {

    
    const prop = props[key];
    
    if (!prop) {
      const formValue = formData[key];
      
      if (!formValue || typeof formValue !== 'object') {
        return;
      }
      
      const bpTemplate = formValue.bindingPoint;

      
      if (bpTemplate === undefined || bpTemplate === null) {
        return;
      }
      
      let singleRows: SingleRow[] = [];
      let multiRows: MultiRow[]   = [];
      
      // Process custom field bindingPoint
      if (Array.isArray(bpTemplate)) {
        const hasMeaningfulMap = bpTemplate.some(item => 
          typeof item === "object" && 
          item !== null && 
          "map" in item && 
          item.map !== "null" && 
          item.map !== null && 
          item.map !== ""
        );
        
        if (hasMeaningfulMap) {
          singleRows = bpTemplate.map(item => ({
            spType:  item.state || "",
            spIndex: item.path || "",
            spText:  item.map || ""
          }));
        } else {
          multiRows = bpTemplate.map(pt => ({
            label: pt.state || "",
            value: pt.path || ""
          }));
        }
      } else if(typeof bpTemplate === "object") {
        singleRows = [{
          spType:  bpTemplate.state || "",
          spIndex: bpTemplate.path || "",
          spText:  bpTemplate.map || ""
        }];
      }
      
      // Set initial data for custom field
      const initialDataPayload = {
        dataName:   key, // Use key as name for custom fields
        dataDescription: "",
        dataType:   formValue.dataType || "literal",
        singleRows,
        multiRows,
        accuracy:   formValue.accuracy || 0,
        unit:       formValue.unit || "",
        defaultModelValue: typeof bpTemplate === "string" ? bpTemplate : ""
      };
      
      
      setEditCustomRow({ topic, key });
      setInitialData(initialDataPayload);
      setDlgTopic(topic);
      setAddDlgVisible(true);
      return;
    }
   
    const bpTemplate = prop.bindingPoint;
    
    if (bpTemplate === undefined || bpTemplate === null) {
      return;
    }
    let singleRows: SingleRow[] = [];
    let multiRows: MultiRow[]   = [];
  
    if (Array.isArray(bpTemplate)) {
      // Check if any item has a meaningful 'map' property (not "null")
      const hasMeaningfulMap = bpTemplate.some(item => 
        typeof item === "object" && 
        item !== null && 
        "map" in item && 
        item.map !== "null" && 
        item.map !== null && 
        item.map !== ""
      );
      
      if (hasMeaningfulMap) {
        // Convert array items to singleRows format
        singleRows = bpTemplate.map(item => ({
          spType:  item.state || "",
          spIndex: item.path || "",
          spText:  item.map || ""
        }));
      } else {
        // multi-path: array without meaningful map property
        multiRows = bpTemplate.map(pt => ({
          label: pt.state || "",
          value: pt.path || ""
        }));
      }
    } else if(typeof bpTemplate === "object") {
      // single-path: single object
      singleRows = [{
        spType:  bpTemplate.state || "",
        spIndex: bpTemplate.path || "",
        spText:  bpTemplate.map || ""
      }];
    } else if(typeof bpTemplate === "string") {

    }
  
    setEditCustomRow({ topic, key });
    const initialDataPayload = {
      dataName:   prop.title,
      dataDescription: prop.description,
      dataType:   prop.dataType,
      singleRows,
      multiRows,
      accuracy:   prop.accuracy,
      unit:       prop.unit,
      defaultModelValue: typeof bpTemplate === "string" ? bpTemplate : ""
    };
    
    setInitialData(initialDataPayload);
    setDlgTopic(topic);
    setAddDlgVisible(true);
  };
  const handleDialogShow = () => {
    const q = new Quill(quillContainerRef.current, {
      theme:  'snow',
      modules:{ toolbar: false },
    });
    quillInstanceRef.current = q;
    q.on('text-change', () => setEditHtml(q.root.innerHTML));
    q.keyboard.addBinding({ key: 13, format: ['code-block'] }, r => {
      q.insertText(r.index, '\n', Quill.sources.USER);
      q.setSelection(r.index + 1, Quill.sources.SILENT);
    });
  
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const q = quillInstanceRef.current;
        if (!q) return;
        q.clipboard.dangerouslyPasteHTML(0, editHtml || '', 'api');
        q.formatLine(0, q.getLength(), 'code-block', true);
      });
    });
  };

  const handleDialogHide = () => {
    setEditorOpen(false);
    if (quillInstanceRef.current) {
      quillInstanceRef.current.off('text-change');
      quillInstanceRef.current = null;
    }
  };

  function buildLiveDataPayload(
    props: Record<string, any>,
    formData: Record<string, any>
  ) {
 
    const payload: Record<string, any[]> = {};
    FUNCTION_TOPICS.forEach(t => (payload[t.key] = []));

    Object.keys(props).forEach(key => {
      const row = formData[key];
      if (!row) return;                        


      let ft = props[key]?.functionTopic;
      const topics: string[] = Array.isArray(ft)
        ? ft
        : typeof ft === 'string'
          ? [ft]
          : [];

      topics.forEach(tp => {
        if (payload[tp]) {
          payload[tp].push({
            propertyKey: key,
            dataType: row.dataType,
            bindingPoint: row.bindingPoint,
            accuracy: row.accuracy,
            conversionUnit: row.customUnit,
            customConfig: row.customConfig ?? ''
          });
        }
      });
    });

    return payload;
  }

  const onSave = () => {
    if (editKey) {
      const [, propertyKey] = editKey.split('::');
      flushSync(() => updateField(propertyKey, { customConfig: editHtml }));
    }
   setEditKey(null);
    setEditorOpen(false);
  };
  

  const unitOptions = useMemo(() => {
    const schemaUnits = allKeys
      .map(k => props[k]?.unit)
      .filter((u): u is string => typeof u === 'string' && u.trim() !== '');
    return Array.from(new Set([...schemaUnits, ...SAFE_UNIT_SYMBOLS]))
      .sort()
      .map(u => ({ label: u, value: u }));
  }, [schema]);

  const protocolChoice = formData['asset_communication_protocol'] as string | undefined;
  const { header: bindingHeader, tip: bindingTip } = bindingMeta(protocolChoice);

  const updateField = (key: string, patch: Partial<any>) =>
    setFormData(prev => ({
      ...prev,
      [key]: {                    
        ...(prev?.[key] || {}),
        dataType: prev?.[key]?.dataType  ?? 'literal',
        ...patch
      }
    }));
    
  const dynamicTopics = useMemo(() => {
    const topics = new Set<string>();
    topics.add("No Functional Topic");
    Object.keys(props).forEach(k => {
      const ft = props[k]?.functionTopic;
      if (Array.isArray(ft)) ft.forEach(t => topics.add(t));
      else if (typeof ft === 'string') topics.add(ft);
    });
    return Array.from(topics);
  }, [props]);

  const isVisibleRow = (k: string): boolean => {
    const p = props[k];
    
    const formValue = formData[k];
    const isCustomLiveDataField = formValue && 
      typeof formValue === 'object' && 
      (formValue.dataType || formValue.bindingPoint !== undefined || formValue.accuracy !== undefined || formValue.unit !== undefined);
    
    if (!p || p.segment !== 'realtime') {
      if (isCustomLiveDataField) {
        return true;
      }
      return false;
    }

    const fts: string[] = Array.isArray(p.functionTopic)
      ? p.functionTopic
      : typeof p.functionTopic === 'string'
        ? [p.functionTopic]
        : [];

    return fts.some(t => dynamicTopics.includes(t));
  };


  useEffect(() => {
    const visibleKeys = allKeys.filter(isVisibleRow);
    if (!visibleKeys.length) return;
    setFormData(prev => {
      const updated = { ...prev };
      let   changed = false;
      visibleKeys.forEach(key => {
        const schemaProp = props[key];
        if (!updated[key]) updated[key] = {};
        const next = {
          ...updated[key],
          unit:           updated[key].unit           ?? schemaProp.unit           ?? '',
          accuracy:       updated[key].accuracy       ?? schemaProp.accuracy       ?? 0,
          bindingPoint:   updated[key].bindingPoint   ?? schemaProp.bindingPoint   ?? '',
          customConfig: updated[key].customConfig ?? schemaProp.customConfig ?? '',
        };

        if (JSON.stringify(next) !== JSON.stringify(updated[key])) {
          console.log(`[Live-Data] patching ${key}`, { before: updated[key], after: next });
          updated[key] = next;
          changed = true;
        }
      });
      return changed ? updated : prev;            
    });
  }, [props, allKeys, dynamicTopics]);

  const handleAddCustom = async (payload: {
    dataName:   string;
    dataDescription: string;
    dataType:   string | null;
    singleRows: SingleRow[];
    multiRows:  MultiRow[];
    accuracy:   number;
    unit:       string | null;
    defaultModelValue: string;
  }) => {
    if (!dlgTopic) return;
    console.log("payload ",payload);
    const prefix = payload.dataName
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '_')
      .replace(/[^\w_]/g, '') || 'custom_dp';
  
    // ─── EDIT MODE ──────────────────────────────────────────
    if (editCustomRow) {
      const { topic, key } = editCustomRow;
      const newKey = prefix;
      const firstSingle = payload.singleRows[0] || { spType: '', spIndex: '', spText: '' };
      const DefaultData = {
        segment: "realtime",
        model: true,
        owner_ref: "application",
        title: payload.dataName,
        description: payload.dataDescription,
        type: "",
        isCustom: true,
        functionTopic: dlgTopic === "No Functional Topic" ? [] : dlgTopic!,
        dataType:       payload.dataType  ?? 'literal',
        accuracy:      payload.accuracy ?? 0,
        unit:          payload.unit ?? '',
      }

      if(key !== newKey) {
        setFormData(prev => {
          const updated = { ...prev };
          delete updated?.[key];
          return updated;
        });
        setCustomProps(prev => {
          const updated = { ...prev };
          delete updated[key];
          return updated;
        });
        setSchema((prev: any) => {
          const updatedProperties = { ...prev.properties };
          delete updatedProperties[key];
          return { ...prev, properties: updatedProperties}
        });
      }

      if(payload.singleRows.length === 0 && payload.multiRows.length === 0) {
        setCustomProps(prev => ({
          ...prev,
          [newKey]: {
            ...DefaultData,
            bindingPoint:  payload.defaultModelValue,
          }
        }));

        updateField(newKey, {
          dataType:       payload.dataType  ?? 'literal',
          accuracy:       payload.accuracy ?? 0,
          unit:           payload.unit      ?? '',
          bindingPoint:   payload.defaultModelValue
        });

        await handleUpdate(key, {
          [newKey]: {
            ...DefaultData,
            bindingPoint:   payload.defaultModelValue
          }
        });
      } else if (payload.singleRows.length > 1) {
        const bpArray = payload.singleRows
          .map(r => ({ state: r.spType, path: r.spIndex, map: r.spText }));
    
        setCustomProps(prev => ({
          ...prev,
          [newKey]: {
            ...DefaultData,
            bindingPoint:  bpArray
          }
        }));
        updateField(newKey, {
          dataType:     payload.dataType  ?? 'literal',
          accuracy:     payload.accuracy ?? 0,
          unit:         payload.unit      ?? '',
          bindingPoint: bpArray
        });
        await handleUpdate(key, {
          [newKey]: {
            ...DefaultData,
            bindingPoint:   bpArray
          }
        });
      } else if (payload.singleRows.length === 1) {
        const { spType, spIndex, spText } = firstSingle;
        const singlePathBinding = [{
          state: spType,
          path:  spIndex,
          map:   spText,
        }];
        
        setCustomProps(prev => ({
          ...prev,
          [newKey]: {
            ...DefaultData,
            bindingPoint: singlePathBinding
          }
        }));

        updateField(newKey, {
          dataType:       payload.dataType  ?? 'literal',
          bindingPoint:   singlePathBinding,
          accuracy:       payload.accuracy ?? 0,
          unit:           payload.unit      ?? ''
        });

        await handleUpdate(key, {
          [newKey]: {
            ...DefaultData,
            bindingPoint: singlePathBinding
          }
        });
      } else if (payload.multiRows.length > 0) {
        const bpArray = payload.multiRows
          .map(r => ({ state: r.label, path: r.value, map: "null" }));
        setCustomProps(prev => ({
          ...prev,
          [newKey]: {
            ...DefaultData,
            bindingPoint: bpArray
          }
        }));

        updateField(newKey, {
          dataType:       payload.dataType ?? 'literal',
          accuracy:       payload.accuracy ?? 0,
          unit:           payload.unit      ?? '',
          bindingPoint:   bpArray
        });

        await handleUpdate(key, {
         [newKey]: {
            ...DefaultData,
            bindingPoint:   bpArray
         }
        });
      }
  
      setEditCustomRow(null);
      setAddDlgVisible(false);
      return;
    }
  
    // ─── CREATE MODE ───────────────────────────────────────────
  
    if(payload.singleRows.length === 0 && payload.multiRows.length === 0) {
      const key = prefix;
      setCustomProps(prev => ({
        ...prev,
        [key]: {
          title:         payload.dataName,
          segment:       'realtime',
          functionTopic: dlgTopic === "No Functional Topic" ? [] : dlgTopic!,
          unit:          payload.unit ?? '',
          isCustom:      true,
          bindingPoint:  payload.defaultModelValue,
          description:   payload.dataDescription,
          accuracy:      payload.accuracy ?? 0,
          dataType:       payload.dataType  ?? 'literal',
        }
      }));
      updateField(key, {
        dataType:       payload.dataType  ?? 'literal',
        accuracy:       payload.accuracy ?? 0,
        unit:           payload.unit      ?? '',
        bindingPoint:   payload.defaultModelValue
      });
      await handleCustomPropertySave(payload, key, {
        dataType:       payload.dataType  ?? 'literal',
        bindingPoint:   payload.defaultModelValue,
        accuracy:       payload.accuracy ?? 0,
        unit:           payload.unit ?? '',
        functionTopic: dlgTopic === "No Functional Topic" ? [] : dlgTopic!
      });
    }

    else if (payload.singleRows.length > 1) {
      const key = prefix;
      const bpArray = payload.singleRows
        .map(r => ({ state: r.spType, path: r.spIndex, map: r.spText }));
  
      setCustomProps(prev => ({
        ...prev,
        [key]: {
          title:         payload.dataName,
          segment:       'realtime',
          functionTopic: dlgTopic === "No Functional Topic" ? [] : dlgTopic!,
          unit:          payload.unit ?? '',
          isCustom:      true,
          bindingPoint:  bpArray,
          description:   payload.dataDescription,
          accuracy:      payload.accuracy ?? 0,
          dataType:       payload.dataType  ?? 'literal'
        }
      }));
      updateField(key, {
        dataType:       payload.dataType  ?? 'literal',
        accuracy:       payload.accuracy ?? 0,
        unit:           payload.unit      ?? '',
        bindingPoint:   bpArray
      });
      await handleCustomPropertySave(payload, key, {
        dataType:       payload.dataType  ?? 'literal',
        bindingPoint:   bpArray,
        accuracy:       payload.accuracy ?? 0,
        unit:           payload.unit ?? '',
        functionTopic: dlgTopic === "No Functional Topic" ? [] : dlgTopic!
      });
    }

    else if (payload.singleRows.length === 1) {
      const { spType, spIndex, spText } = payload.singleRows[0];
      const key = prefix;
      const singlePathBinding = [{
        state: spType,
        path:  spIndex,
        map:   spText,
      }];
  
      setCustomProps(prev => ({
        ...prev,
        [key]: {
          title:         payload.dataName,
          segment:       'realtime',
          functionTopic: dlgTopic === "No Functional Topic" ? [] : dlgTopic!,
          unit:          payload.unit ?? '',
          isCustom:      true,
          bindingPoint:  singlePathBinding,
          description:   payload.dataDescription,
          accuracy:      payload.accuracy ?? 0,
          dataType:       payload.dataType  ?? 'literal'
        }
      }));
      updateField(key, {
        dataType:       payload.dataType  ?? 'literal',
        bindingPoint:   singlePathBinding,
        accuracy:       payload.accuracy ?? 0,
        unit:           payload.unit      ?? ''
      });
      await handleCustomPropertySave(payload, key, {
        dataType:       payload.dataType  ?? 'literal',
        bindingPoint:   singlePathBinding,
        accuracy:       payload.accuracy ?? 0,
        unit:           payload.unit ?? '',
        functionTopic: dlgTopic === "No Functional Topic" ? [] : dlgTopic!
      });
    }
      // multi-path creation
    else if (payload.multiRows.length > 0) {
      const key = prefix;
      const bpArray = payload.multiRows
        .map(r => ({ state: r.label, path: r.value, map: "null" }));
      console.log("bpArray ",bpArray)
      setCustomProps(prev => ({
        ...prev,
        [key]: {
          title:         payload.dataName,
          segment:       'realtime',
          functionTopic: dlgTopic === "No Functional Topic" ? [] : dlgTopic!,
          unit:          payload.unit  ?? '',
          isCustom:      true,
          bindingPoint:  bpArray,
          description:   payload.dataDescription,
          accuracy:      payload.accuracy ?? 0,
        }
      }));
      updateField(key, {
        dataType:       payload.dataType ?? 'literal',
        accuracy:       payload.accuracy ?? 0,
        unit:           payload.unit    ?? '',
        bindingPoint:   bpArray
      });
      await handleCustomPropertySave(payload, key, {
        dataType:       payload.dataType  ?? 'literal',
        bindingPoint:   bpArray,
        accuracy:       payload.accuracy ?? 0,
        unit:           payload.unit ?? '',
        functionTopic: dlgTopic === "No Functional Topic" ? [] : dlgTopic!
      });
    }
  
    setAddDlgVisible(false);
    setDlgTopic(null);
  };

  const handleCustomPropertySave = async (payload: Record<string, any>, newKey: string, customProperties: Record<string,any>) => {
    try {
      const companyData = await getAccessGroup();
      const customPropertyData = {
        company_ifric_id: companyData.company_ifric_id,
        product_type: schema["$id"],
        template_id: schema["$id"],
        apply_to_template: true,
        properties: ""
      }
  
      const properties: Record<string, PropertiesType> = {
        [newKey]: {
          segment: "realtime",
          model: true,
          owner_ref: "application",
          title: payload.dataName,
          description: payload.dataDescription,
          type: "",
          isCustom: true,
          ...customProperties
        }
      };

      setSchema((prev: any) => ({
        ...prev,
        properties: { ...prev.properties, ...properties }
      }))
      customPropertyData.properties = JSON.stringify(properties);
      return await createModelCustomProperties(customPropertyData);
    } catch(error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'Custom Property save failed',
      });
    }
  }

  const handleUpdate = async (key: string, updatedData: Record<string,any>) => {
    try {
      const companyData = await getAccessGroup();
      
      await updateCustomProperties(companyData.company_ifric_id, schema["$id"], key, updatedData);
      setSchema((prev: any) => {
        const propertiesCopy = { ...(prev.properties || {}) };
        if(propertiesCopy[key]) {
          delete propertiesCopy[key];
        }
        return {
          ...prev,
          properties: {
            ...propertiesCopy,
            ...updatedData
          }
        };
      })
    } catch(error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'Custom Property save failed',
      });
    }
  }

  const handleDelete = async (topic: string, key: string) => {
    try {
      const companyData = await getAccessGroup();
      setFormData(prev => {
        const updated = { ...prev };
        delete updated?.[key];
        return updated;
      });
      setCustomProps(prev => {
        const updated = { ...prev };
        delete updated[key];
        return updated;
      });
      // delete in template if saved custom property gets deleted
      await deleteCustomProperties(companyData.company_ifric_id, schema["$id"], key);

      setSchema((prev:any) => {
        const propertiesCopy = { ...(prev.properties || {}) };
        if(propertiesCopy[key]) {
          delete propertiesCopy[key];
        }
        return {
          ...prev,
          properties: {
            ...propertiesCopy
          }
        };
      });
    } catch(error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'Custom Property save failed',
      });
    }
  }

  const topicsMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    map["No Functional Topic"] = [];
    dynamicTopics.forEach(t => { if (t !== "No Functional Topic") { map[t] = []; }});
    
    Object.keys(props).forEach(k => {
      const seg = props[k]?.segment;
      if (seg !== 'realtime') return;
      const fts = Array.isArray(props[k].functionTopic)
        ? props[k].functionTopic
        : typeof props[k].functionTopic === 'string'
          ? [props[k].functionTopic]
          : [];
      if (fts.length === 0 || fts.every(t => !t.trim())) {
        map["No Functional Topic"].push(k);
      }
      fts.forEach(tp => {
        if (map[tp]) map[tp].push(k);
      });
    });
    
    Object.keys(formData).forEach(k => {
      const formValue = formData[k];
      const isCustomLiveDataField = formValue && 
        typeof formValue === 'object' && 
        (formValue.dataType || formValue.bindingPoint !== undefined || formValue.accuracy !== undefined || formValue.unit !== undefined);
      
      if (props[k] || !isCustomLiveDataField) return;
      
      map["No Functional Topic"].push(k);
    });
    
    return map;
  }, [props, dynamicTopics, formData]);

  const toggleAccordion = (rowKey: string) => {
      setAccordionStates(prev => ({
        ...prev,
        [rowKey]: !prev[rowKey],
      }));
    };

  const renderTable = (topic: string) => {
    const rows = topicsMap[topic];
    const isFunctionalTopic = topic !== "No Functional Topic"
    if (topic !== "No Functional Topic" && rows.length === 0) return null;

    const valueList = rows.map(k => ({
      key: k,
      row: formData?.[k] ?? {}
    }));

    return (
      <Panel
        headerTemplate={(options) => {
          const isPanelOpen = !options.collapsed
          return (
            <div className='flex justify-content-between align-items-center cursor-pointer' tabIndex={0} onClick={options.onTogglerClick} >
              <h3 className="funtion-topic" id={`${topic.replaceAll(" ", "-").toLowerCase()}-binding`}>
                {isFunctionalTopic ? "Function Topic:" : ""}
                <div className={`topic-name ${isFunctionalTopic ? "" : "no_function"}`}>{topic}</div>
                <img
                  src="/button_icons/information-circle-grey.svg"
                  alt="info"
                  className="topic-outside-icon"
                />
              </h3>
              <Image src="/button_icons/arrow-down-01.svg" className={isPanelOpen ? 'rotate-180' : ''} style={{ padding: '3px', backgroundColor: '#f3f3f5', borderRadius: '4px' }} width={24} height={24} alt="accordion state icon" />
            </div>
          )
        }}
        toggleable
        collapsed={true}
        key={topic}
        className='live_data_panel_section'
      >
      <div className="live-data-table" >
        <DataTable value={valueList} className="p-datatable-sm" key={`${topic}-${JSON.stringify(accordionStates)}`}>
          <Column
            header="Data Name"
            body={(d) => {
              const isCustom = !!props[d.key]?.isCustom;
              const isCustomField = isCustom || !props[d.key];
              const title    = props[d.key]?.title ?? d.key;
              const iconSrc  = isCustomField
                ? '/button_icons/Group-grey.svg'
                : '/button_icons/Group-blue.svg';
            return (
              <div className="data-name-cell">
                <Tooltip target=".cell-icon" className='sidebar_tooltip' style={{marginTop: "-5px"}}/>
                <img src={iconSrc} alt="group-icon" className="cell-icon" data-pr-tooltip={isCustomField ? "Custom Data Point" : "Industry Fusion Standard"} data-pr-position="top" />
                <InputText
                  value={title}
                  readOnly
                  className="ifx-input-text"
                />
              </div>
              );
            }}
          />
          <Column header="Data Type" body={(d) => (
            <Dropdown value={d.row.dataType ?? 'literal'} options={DATA_TYPE_OPTIONS}
              onChange={e => updateField(d.key, { dataType: e.value })}
              className="ifx-dropdown-with-icon" panelClassName='global_dropdown_panel' 
              disabled={readOnly}
            />
          )} />
          <Column
            headerStyle={{ width: '50%' }}
            header={bindingHeader}
            body={d => {
              const bpTemplate = formData?.[d.key]?.bindingPoint || props[d.key]?.bindingPoint;
              
              // Check if array has meaningful map property (not "null")
              const hasMeaningfulMap = Array.isArray(bpTemplate) && bpTemplate.some(item => 
                typeof item === "object" && 
                item !== null && 
                "map" in item && 
                item.map !== "null" && 
                item.map !== null && 
                item.map !== ""
              );
      
              // ── multi‐path (array without meaningful maps)
              if (Array.isArray(bpTemplate) && bpTemplate.length && !hasMeaningfulMap) {
                const isAccordionOpen = accordionStates[`${topic}-binding`] ?? false;
                return (
                  <div className="binding-list">
                    {isAccordionOpen && bpTemplate.map((pt, idx) => {
                    
                      // ── read initial values ─────────────────────────────
                      const normPath = pt.path === 'null' ? '' : pt.path;
                      const normMap  = pt.map  === 'null' ? '' : pt.map;
           
                      const savedPath =  (formData?.[d.key]?.bindingPoint ?? {}).path ?? normPath;
                      const savedMap  =  (formData?.[d.key]?.bindingPoint  ?? {}).map ?? normMap;
                      return (
                        <div key={idx} className="binding-row">
    
                          <InputText 
                            value={pt.state || ''} 
                            readOnly={readOnly} 
                            placeholder={!pt.state || pt.state.trim() === '' ? "Option 1" : undefined}
                            className="ifx-binding-pill w-full" 
                            onChange={e => {
                              const currentPaths = formData?.[d.key]?.bindingPoint ?? props[d.key]?.bindingPoint;
                              const updatedPoints = currentPaths.map((item, i) => {
                                if (i === idx) {
                                  return {
                                    ...item,
                                    state: e.target.value,
                                  };
                                }
                                return item;
                              });
                             
                              updateField(d.key, {
                                bindingPoint: updatedPoints,
                              });
                            }}
                            tooltip={pt?.state?.length > 4 ? pt.state : undefined} 
                            tooltipOptions={{ position: 'top' }}
                          />
              
                          {/* path */}
                          <InputText
                            value={savedPath}
                            placeholder="e.g. ns=4;i=32 or /topic/temperature"
                            className="ifx-binding-pill w-full"
                            readOnly={readOnly}
                            onChange={e => {
                              const currentPaths = formData?.[d.key]?.bindingPoint ?? props[d.key]?.bindingPoint;
                              const updatedPoints = currentPaths.map((item, i) => {
                                if (i === idx) {
                                  return {
                                    ...item,
                                    path: e.target.value,
                                  };
                                }
                                return item;
                              });
                             
                              updateField(d.key, {
                                bindingPoint: updatedPoints,
                              });
                            }}
                            tooltip={savedPath?.length > 4 ? savedPath : undefined} tooltipOptions={{ position: 'top' }}
                          />
              
                          {/* map */}
                          {(pt.map !== "null") && <InputText
                            value={savedMap}
                            placeholder="Value Map"
                            className="ifx-binding-pill w-full"
                            readOnly={readOnly}
                            onChange={e => {
                              console.log("called multi-path map for", d.key, "index:", idx, "value:", e.target.value);
                              const currentPaths = formData?.[d.key]?.bindingPoint ?? props[d.key]?.bindingPoint;
                              const updatedPoints = currentPaths.map((item, i) => {
                                if (i === idx) {
                                  return {
                                    ...item,
                                    map: e.target.value,
                                  };
                                }
                                return item;
                              });
                        
                              updateField(d.key, {
                                bindingPoint: updatedPoints,
                              });
                            }}
                            tooltip={savedMap?.length > 4 ? savedMap : undefined} tooltipOptions={{ position: 'top' }}
                          />}
                        </div>
                      );
                    })}
                    <button className='global-button is-link accordion_open_button' onClick={() => toggleAccordion(`${topic}-binding`)}>
                      <div>{isAccordionOpen ? "Hide" : `Show ${bpTemplate?.length}`} Data Points</div>
                      <Image src="/dropdown-icon-blue.svg" className={isAccordionOpen ? "rotate-180" : ""} width={18} height={18} alt='dropdown icon' />
                    </button>
                  </div>
                );
              } else if(Array.isArray(bpTemplate) && bpTemplate.length && hasMeaningfulMap) {
                // ── single‐path with maps (array with meaningful maps)
                const isAccordionOpen = accordionStates[`${topic}-binding`] ?? false;
                return (
                  <div className="binding-list">
                    {isAccordionOpen && bpTemplate.map((pt, idx) => {
                      // ── read initial values ─────────────────────────────
                      const savedPath = pt.path === 'null' ? '' : pt.path;
                      const savedMap  = pt.map  === 'null' ? '' : pt.map;
                      const savedState = pt.state === 'null' ? '' : pt.state;
                      return (
                        <div key={idx} className="binding-row">
    
                          <InputText 
                            value={savedState || ''} 
                            readOnly={readOnly} 
                            placeholder={!savedState || savedState.trim() === '' ? "Option 1" : undefined}
                            className="ifx-binding-pill w-full" 
                            onChange={e => {
                              const currentPaths = formData?.[d.key]?.bindingPoint ?? props[d.key]?.bindingPoint;
                              const updatedPoints = currentPaths.map((item, i) => {
                                if (i === idx) {
                                  return {
                                    ...item,
                                    state: e.target.value,
                                  };
                                }
                                return item;
                              });
                             
                              updateField(d.key, {
                                bindingPoint: updatedPoints,
                              });
                            }}
                            tooltip={pt?.state?.length > 4 ? pt.state : undefined} 
                            tooltipOptions={{ position: 'top' }}
                          />
              
                          {/* path */}
                          <InputText
                            value={savedPath}
                            placeholder="e.g ns=4;i=32 or /topic/temperature"
                            className="ifx-binding-pill w-full"
                            readOnly={readOnly}
                            onChange={e => {
                              const currentPaths = formData?.[d.key]?.bindingPoint ?? props[d.key]?.bindingPoint;
                              const updatedPoints = currentPaths.map((item, i) => {
                                if (i === idx) {
                                  return {
                                    ...item,
                                    path: e.target.value,
                                  };
                                }
                                return item;
                              });
                             
                              updateField(d.key, {
                                bindingPoint: updatedPoints,
                              });
                            }}
                            tooltip={savedPath?.length > 4 ? savedPath : undefined} tooltipOptions={{ position: 'top' }}
                          />
              
                          {/* map */}
                          <InputText
                            value={savedMap}
                            placeholder="Value Map"
                            className="ifx-binding-pill w-full"
                            readOnly={readOnly}
                            onChange={e => {
                              const currentPaths = formData?.[d.key]?.bindingPoint ?? props[d.key]?.bindingPoint;
                              const updatedPoints = currentPaths.map((item, i) => {
                                if (i === idx) {
                                  return {
                                    ...item,
                                    map: e.target.value,
                                  };
                                }
                                return item;
                              });
                        
                              updateField(d.key, {
                                bindingPoint: updatedPoints,
                              });
                            }}
                            tooltip={savedMap?.length > 4 ? savedMap : undefined} tooltipOptions={{ position: 'top' }}
                          />
                        </div>
                      );
                    })}
                    <button className='global-button is-link accordion_open_button' onClick={() => toggleAccordion(`${topic}-binding`)}>
                      <div>{isAccordionOpen ? "Hide" : `Show ${bpTemplate?.length}`} Data Points</div>
                      <Image src="/dropdown-icon-blue.svg" className={isAccordionOpen ? "rotate-180" : ""} width={18} height={18} alt='dropdown icon' />
                    </button>
                  </div>
                );
              } else if(typeof bpTemplate === "object" && !Array.isArray(bpTemplate)) {
                // Single path object - convert to array structure
                const savedPath = bpTemplate.path === 'null' ? '' : bpTemplate.path;
                const savedMap  = bpTemplate.map  === 'null' ? '' : bpTemplate.map;
                console.log("savedMap",savedMap)
                const savedState = bpTemplate.state === 'null' ? '' : bpTemplate.state;
                return (
                  <div className="binding-row">
                    <InputText 
                      value={savedState || ''} 
                      readOnly={readOnly} 
                      placeholder={!savedState || savedState.trim() === '' ? "Option 1" : undefined}
                      className="ifx-binding-pill w-full" 
                      onChange={e =>
                        updateField(d.key, {
                          bindingPoint: [{
                            ...bpTemplate,
                            state: e.target.value
                          }]
                        })
                      }
                      tooltip={bpTemplate.state && bpTemplate.state.length > 4 ? bpTemplate.state : undefined } 
                      tooltipOptions={{ position: 'top' }} 
                    />
  
                    {/* path */}
                    <InputText
                      value={savedPath}
                      placeholder="e.g ns=4;i=32 or /topic/temperature"
                      className="ifx-binding-pill w-full"
                      readOnly={readOnly}
                      onChange={e =>
                        updateField(d.key, {
                          bindingPoint: [{
                            ...bpTemplate,
                            path: e.target.value
                          }]
                        })
                      }
                      tooltip={bpTemplate.path && bpTemplate.path.length > 4 ? bpTemplate.path : undefined } tooltipOptions={{ position: 'top' }}
                    />
        
                    {/* map */}
                    <InputText
                      value={savedMap}
                      placeholder="Value Map"
                      className="ifx-binding-pill w-full"
                      readOnly={readOnly}
                      onChange={e =>
                        updateField(d.key, {
                          bindingPoint: [{
                            ...bpTemplate,
                            map: e.target.value
                          }]
                        })
                      }
                      tooltip={bpTemplate.map && bpTemplate.map.length > 4 ? bpTemplate.map : undefined } tooltipOptions={{ position: 'top' }}
                    />
                  </div>
                );
              } else if (bpTemplate === null || bpTemplate === "null" || typeof bpTemplate === "string") {
                return (
                  <div className="single-binding-row flex gap-2">
                    <InputText
                      value={bpTemplate && bpTemplate !== "null" ? bpTemplate : ''}
                      placeholder="e.g ns=4;i=32 or /topic/temperature"
                      className="ifx-input-text w-full"
                      readOnly={readOnly}
                      onChange={e =>
                        updateField(d.key, { bindingPoint: e.target.value })
                      }
                      tooltip={bpTemplate && bpTemplate.length > 4 ? bpTemplate : undefined } tooltipOptions={{ position: 'top' }}
                    />
                  </div>
                );
              } else if(typeof bpTemplate === "string") {
                return (
                  <InputText
                    value={bpTemplate}
                    placeholder={'e.g ns=4;i=32 or /topic/temperature'}
                    className="ifx-input-text w-full"
                    readOnly={readOnly}
                    onChange={e =>
                      updateField(d.key, { bindingPoint: e.target.value })
                    }
                    tooltip={bpTemplate && bpTemplate.length > 4 ? bpTemplate : undefined } tooltipOptions={{ position: 'top' }}
                  />
                );
              } else {
                return (
                  <InputText
                    value={d.row.bindingPoint ?? ''}
                    placeholder={d.row.bindingPoint ? undefined : 'e.g ns=4;i=32 or /topic/temperature'}
                    className="ifx-input-text w-full"
                    readOnly={readOnly}
                    onChange={e =>
                      updateField(d.key, { bindingPoint: e.target.value })
                    }
                  />
                );
              }
            }}
          />
          <Column header="Accuracy" body={(d) => (
            <InputNumber value={d.row.accuracy ?? props[d.key]?.accuracy ?? 0} mode="decimal" minFractionDigits={0} maxFractionDigits={2}
              onValueChange={(e) =>
              updateField(d.key, { accuracy: e.value ?? 0 })
              }
              readOnly={readOnly}
              inputStyle={{maxWidth: '70px'}}
              inputClassName="ifx-input-number" />
          )} />
          <Column header="Unit" body={(d) => (
          
            <Dropdown value={d.row.unit ?? props[d.key]?.unit ?? ''} options={unitOptions} editable
              onChange={(e) =>
                updateField(d.key, { unit: e.value })
              }
              className="ifx-dropdown-with-icon" filter
              panelClassName='global_dropdown_panel'
              disabled={readOnly}
              style={{minWidth: '110px'}}
              />  
          )} />
         <Column
            headerStyle={{ width: '3em' }}
            body={d => {
              const hasExpression = !!formData?.[d.key]?.customConfig?.trim();
              const isCustom = !!props[d.key]?.isCustom;
              const iconSrc  = !hasExpression
                ? '/button_icons/math-grey.svg'
                : '/button_icons/math-blue.svg';
              const iconClass = isCustom
                ? 'cell-icon-code-large'
                : 'cell-icon-code-small';
              
              return (
                <span className='math-icon-background'>
                <img
                  src={iconSrc}
                  alt="math-icon"
                  className={iconClass}
                  onClick={() => onOpenEditor(topic, d.key)}
                />
                </span>
              );
            }}
          />

          {!router.pathname.includes("view") && <Column
            header=""
            body={(d) => {
              const isCustom = !!props[d.key]?.isCustom;
              const isCustomField = isCustom || !props[d.key];
              if (!isCustomField) return null;
              return (
                <div className="flex gap-2 align-items-center justify-content-center">
                  <img
                    src="/button_icons/pencil-edit-01.svg"
                    alt="Edit"
                    className="cell-icon-action"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onClickEdit(topic, d.key)}
                    
                  />
                  <div className="delete-icon-wrapper" 
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleDelete(topic, d.key)}>
                    <img
                      src="/button_icons/delete-02.svg"
                      alt="Delete"
                      className="cell-icon-action"
                    />
                  </div>
                </div>
              );
            }}
            style={{ width: '10em', textAlign: 'center' }}
          />}

        </DataTable>
        {!router.pathname.includes("view") && 
          <div className="text-center mt-3">
            <Button icon="pi pi-plus" label="Add Custom Field"
              className="global-button is-grey add-custom-live-data"
              onClick={() => onClickAdd(topic)}
              
              />
          </div>
        }
      </div>
    </Panel>
    );
  };
  const footer = (
    <div className="sub-schema-all-footer">
      <Button className="global-button is-grey" onClick={handleDialogHide} >
        <span>Discard</span>
        <img src="/button_icons/cancel-circle.svg" alt="Cancel" />
      </Button>
      <Button
        className="global-button"
        onClick={onSave} 
      >
        <span>Save</span>
      </Button>
    </div>
  );
  const dpcHeader = (
    <div className="dpc-header">
      <span>Data Point Configuration</span>
      <img
        src="/button_icons/checkmark-circle-02.svg"
        alt="Verified"
        className="checkmark-icon-connectivity"
      />
    </div>
  );
  return (
    <>
      <section className="section-wrapper">
        <h2 className="global-header-with-icon -mb-4">
          Live Data
          {
            lastStatusRef.current === "complete" ?
            <img
              src="/button_icons/checkmark-circle-02.svg"
              alt="Verified"
              className="checkmark-icon-connectivity"
            />
            :
            <img
              src="/button_icons/alert-circle.svg"
              alt="alert"
              className="global-header-icon"
            />
          }
        </h2>
        
        {dynamicTopics.map((topic) => renderTable(topic))}
        <Tooltip target={`#${FUNCTION_TOPICS.map(t => `${t.key.replaceAll(" ", "-").toLowerCase()}-binding`).join(', #')}`} content={bindingTip} />
      </section>
      <Dialog
        header={dpcHeader}      
        visible={editorOpen}
        footer={readOnly ? null : footer}
        modal
        dismissableMask
        closeOnEscape
        style={{ width: '50vw',height:"50vh" }}
        onShow={handleDialogShow}  
        onHide={handleDialogHide}
        
      >
        <div
          ref={quillContainerRef}
          style={{ height: '25vh' }}
        />
      </Dialog>
      <AddCustomDataPointDialog
        visible={addDlgVisible}
        onHide={() => setAddDlgVisible(false)}
        onSave={handleAddCustom}
        unitOptions={unitOptions}  
        data_type_options={DATA_TYPE_OPTIONS}
        initialData={initialData}
      />

    </>
   
  );
});

export default LiveDataSection;
