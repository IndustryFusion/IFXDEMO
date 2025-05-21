// src/components/pdt-form/live-data-section.tsx
import React, { useMemo } from 'react';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Tooltip } from 'primereact/tooltip';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import * as SafeUnits from 'safe-units';
import "@/styles/pdt-form/live-data-section.css";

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
type TopicKey = (typeof FUNCTION_TOPICS)[number]['key'];

const DATA_TYPE_OPTIONS = [
  { label: 'Literal', value: 'literal' },
  { label: 'Array', value: 'array' },
  { label: 'JSON', value: 'json' },
  { label: 'Binary', value: 'binary' }
];

function bindingMeta(protocol?: string | string[]) {
  const proto = Array.isArray(protocol) ? protocol[0] : protocol ?? '';
  switch (proto.toLowerCase()) {
    case 'opc-ua': return { header: 'Node ID', tip: 'e.g. ns=2;s=Device/Status/Speed' };
    case 'mqtt':   return { header: 'Topic', tip: 'e.g. plant1/boiler1/pressure' };
    case 'modbus': return { header: 'Register Address', tip: 'e.g. 40001 or [FC=3, Addr=100]' };
    case 'http':   return { header: 'Endpoint Path', tip: 'e.g. GET /api/status?id=1' };
    default:       return { header: 'Endpoint Path', tip: 'Choose connectivity protocol first' };
  }
}

interface LiveDataSectionProps {
  schema: any;
  formData: Record<string, any>;
  setFormData: (v: React.SetStateAction<Record<string, any>>) => void;
}

const LiveDataSection: React.FC<LiveDataSectionProps> = ({ schema, formData, setFormData }) => {
  const props = schema?.properties ?? {};
  const allKeys = Object.keys(props);

  const topicsMap = useMemo(() => {
    const map: Record<TopicKey, string[]> = {
      'Eqaas': [], 'Production Sharing': [], 'Predictive Maintenance': []
    };
    allKeys.forEach(k => {
      const p = props[k];
      if (p?.segment !== 'realtime') return;
      const topics: string[] = Array.isArray(p.functionTopic)
        ? p.functionTopic
        : (typeof p.functionTopic === 'string' ? [p.functionTopic] : []);

      FUNCTION_TOPICS.forEach(t => {
        if (topics.map(x => x.toLowerCase()).includes(t.key.toLowerCase()) || topics.length === 0) {
          map[t.key].push(k);
        }
      });
    });
    return map;
  }, [schema]);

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
    setFormData(prev => ({ ...prev, [key]: { ...prev[key], ...patch } }));

  const renderTable = (topic: TopicKey, label: string) => {
    const rows = topicsMap[topic];
    if (rows.length === 0) return null;

    const valueList = rows.map(k => ({ key: k, row: formData[k] ?? {} }));

    return (
      <div className="live-data-table" key={topic}>
        <h3 className="table-title">{label}</h3>
        <DataTable value={valueList} className="p-datatable-sm">
          <Column header="Data Name" body={(d) => (
            <InputText value={props[d.key]?.title ?? d.key} readOnly className="w-full borderless-input" />
          )} />
          <Column header="Data Type" body={(d) => (
            <Dropdown value={d.row.dataType ?? 'literal'} options={DATA_TYPE_OPTIONS}
              onChange={e => updateField(d.key, { dataType: e.value })}
              className="w-full" />
          )} />
          <Column header={bindingHeader} body={(d) => (
            <InputText placeholder={bindingHeader} value={d.row.bindingPoint ?? ''}
              onChange={e => updateField(d.key, { bindingPoint: e.target.value })}
              className="w-full borderless-input" />
          )} />
          <Column header="Accuracy" body={(d) => (
            <InputNumber value={d.row.accuracy ?? 0} mode="decimal" minFractionDigits={0} maxFractionDigits={2}
              onValueChange={e => updateField(d.key, { accuracy: e.value ?? 0 })}
              className="w-full borderless-input" />
          )} />
          <Column header="Unit" body={(d) => (
            <Dropdown value={d.row.unit ?? props[d.key]?.unit ?? ''} options={unitOptions}
              filter showClear onChange={e => updateField(d.key, { unit: e.value })}
              className="w-full" />
          )} />
        </DataTable>
        <div className="text-center my-2">
          <Button icon="pi pi-plus" label="Add Custom Data Point"
            className="p-button-outlined p-button-sm"
            onClick={() => {
              const id = `custom_dp_${Date.now()}`;
              props[id] = { title: 'Custom Data Point', unit: '' };
              updateField(id, { dataType: 'literal', accuracy: 0 });
              topicsMap[topic].push(id);
            }} />
        </div>
      </div>
    );
  };

  return (
    <section className="section-wrapper">
      <h2 className="section-title">Live Data</h2>
      {FUNCTION_TOPICS.map(t => renderTable(t.key, t.label))}
      <Tooltip target={`#${FUNCTION_TOPICS.map(t => `${t.key}-binding`).join(', #')}`} content={bindingTip} />
    </section>
  );
};

export default LiveDataSection;
