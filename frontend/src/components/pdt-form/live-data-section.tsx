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
  const dynamicTopics: string[] = useMemo(() => {
    const topics = new Set<string>();
    allKeys.forEach((k) => {
      const ft = props[k]?.functionTopic;
      if (Array.isArray(ft)) {
        ft.forEach((t) => topics.add(t));
      } else if (typeof ft === "string") {
        topics.add(ft);
      }
    });
    return Array.from(topics);
  }, [schema]);

  // 2) Group your keys by topic exactly as before, but using your dynamicTopics:
  const topicsMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    dynamicTopics.forEach((t) => (map[t] = []));
    allKeys.forEach((k) => {
      const seg = props[k]?.segment;
      if (seg !== "realtime") return;
      let fts: string[] = [];
      if (Array.isArray(props[k].functionTopic)) fts = props[k].functionTopic;
      else if (typeof props[k].functionTopic === "string") fts = [props[k].functionTopic];

      fts.forEach((topic) => {
        if (map[topic]) map[topic].push(k);
      });
    });
    return map;
  }, [schema, dynamicTopics]);
  const renderTable = (topic: string) => {
    const rows = topicsMap[topic];
    if (rows.length === 0) return null;

    const valueList = rows.map(k => ({ key: k, row: formData[k] ?? {} }));

    return (
      <div className="live-data-table" key={topic}>
        <h3 className="funtion-topic" id={`${topic}-binding`}>
          Function Topic:
          <div className="topic-name">{topic}</div>
          <img
            src="/button_icons/information-circle-grey.svg"
            alt="info"
            className="topic-outside-icon"
          />
        </h3>



        <DataTable value={valueList} className="p-datatable-sm">
          <Column
            header="Data Name"
            body={(d) => {

            const isTemplate = !!props[d.key];
            const title = props[d.key]?.title ?? d.key
            return (
              <div className="data-name-cell">
                <img
                  src={isTemplate
                    ? "/button_icons/Group-blue.svg"
                    : "/button_icons/Group-grey.svg"}
                  alt="group-icon"
                  className="cell-icon"
                />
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
              className="ifx-dropdown-with-icon" />
          )} />
          <Column header={bindingHeader} body={(d) => (
            <InputText placeholder={bindingHeader} value={d.row.bindingPoint ?? ''}
              onChange={e => updateField(d.key, { bindingPoint: e.target.value })}
              className="ifx-input-text" />
          )} />
          <Column header="Accuracy" body={(d) => (
            <InputNumber value={d.row.accuracy ?? 0} mode="decimal" minFractionDigits={0} maxFractionDigits={2}
              onValueChange={e => updateField(d.key, { accuracy: e.value ?? 0 })}      
              inputClassName="ifx-input-number" />
          )} />
          <Column header="Unit" body={(d) => (
            <Dropdown value={d.row.unit ?? props[d.key]?.unit ?? ''} options={unitOptions}
              filter onChange={e => updateField(d.key, { unit: e.value })}
              className="ifx-dropdown-with-icon" />
          )} />
          <Column
            headerStyle={{ width: "3em" }}
            body={(d) => {
              const isTemplate = !!props[d.key];
              return (
                <img
                  src={isTemplate
                    ? "/button_icons/math-blue.svg"
                    : "/button_icons/math-grey.svg"}
                  alt="math-icon"
                  className="cell-icon-code"
                />
              );
            }}
          />
        </DataTable>
        <div className="text-center my-2">
          <Button icon="pi pi-plus" label="Add Custom Data Point"
            className="global-button is-grey add-custom-live-data"
            // onClick={() => {
            //   const id = `custom_dp_${Date.now()}`;
            //   props[id] = { title: 'Custom Data Point', unit: '' };
            //   updateField(id, { dataType: 'literal', accuracy: 0 });
            //   topicsMap[topic].push(id);
            // }} 
            
            />
        </div>
      </div>
    );
  };

  return (
    <section className="section-wrapper m-7">
      <h2 className="global-header-with-icon">
        Live Data
        <img
          src="/button_icons/alert-circle.svg"
          alt="alert"
          className="global-header-icon"
        />
      </h2>
      {dynamicTopics.map((topic) => renderTable(topic))}
      <Tooltip target={`#${FUNCTION_TOPICS.map(t => `${t.key}-binding`).join(', #')}`} content={bindingTip} />
    </section>
  );
};

export default LiveDataSection;
