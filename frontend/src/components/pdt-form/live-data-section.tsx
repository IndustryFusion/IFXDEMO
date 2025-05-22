import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  const [editorOpen, setEditorOpen] = useState(false);
  const [editKey, setEditKey]     = useState<string | null>(null);
  const [editHtml, setEditHtml]   = useState<string>('');
  const quillContainerRef = useRef<HTMLDivElement | null>(null);
  const quillInstanceRef  = useRef<Quill | null>(null);
  const [addDlgVisible, setAddDlgVisible] = useState(false);
  const [dlgTopic,       setDlgTopic]     = useState<string | null>(null);

  const onOpenEditor = (topic: string, key: string) => {
    setEditKey(`${topic}::${key}`);                
    const current = formData[topic]?.[key]?.expressionHtml ?? '';
    setEditHtml(current);
    setEditorOpen(true);
  };
  const handleDialogShow = () => {
    if (quillContainerRef.current && !quillInstanceRef.current) {
      const quill = new Quill(quillContainerRef.current, {
        theme: 'snow',
        modules: { toolbar: false }
      });
      quillInstanceRef.current = quill;
      quill.on('text-change', () =>
        setEditHtml(quill.root.innerHTML)
      );
      quill.keyboard.addBinding(
        { key: 13, format: ['code-block'] },  
        (range) => {
          quill.insertText(range.index, '\n', Quill.sources.USER);
          quill.setSelection(range.index + 1, Quill.sources.SILENT);
        }
      );
    }
    quillInstanceRef.current!.root.innerHTML = editHtml || '';
    quillInstanceRef.current!.format('code-block', true);
    quillInstanceRef.current!.focus();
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
            expressionHtml: row.expressionHtml ?? ''
          });
        }
      });
    });

    return payload;
  }

  const onSave = () => {
    if (editKey) {
      const [t, k] = editKey.split('::');
      updateField(t, k, { expressionHtml: editHtml });
    
    }

    const payload = buildLiveDataPayload(props, formData);

    console.log('Live-data payload ready to POST:', payload);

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

  const updateField = (topic: string, key: string, patch: Partial<any>) =>
    setFormData(prev => ({
      ...prev,
      [topic]: {
        ...prev[topic],              
        [key]: {                    
          ...(prev[topic]?.[key] || {}),
          ...patch
        }
      }
    }));
  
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


  const handleAddCustom = (payload: {
    dataName:  string;
    dataType:  string | null;
    commVars:  string[];
    accuracy:  string | null;
    unit:      string | null;
  }) => {
    if (!dlgTopic) return;                             

  
    // const id = `custom_dp_${Date.now()}`;

    // /* 2. extend *schema.properties* in-place so the table picks it up */
    // schema.properties[id] = {
    //   title        : payload.dataName || 'Custom Data Point',
    //   segment      : 'realtime',
    //   functionTopic: dlgTopic,
    //   unit         : payload.unit ?? '',
    // };

    // /* 3. put an *initial* row object into formData so the table shows values */
    // updateField(dlgTopic, id, {
    //   dataType    : payload.dataType ?? 'literal',
    //   bindingPoint: payload.commVars[0] ?? '',
    //   accuracy    : Number(payload.accuracy ?? 0),
    //   customUnit  : payload.unit ?? ''
    // });

    // /* 4. close dialog */
    setAddDlgVisible(false);
  };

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

    const valueList = rows.map(k => ({
      key: k,
      row: formData[topic]?.[k] ?? {}
    }));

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
              onChange={e => updateField(topic, d.key, { dataType: e.value })}
              className="ifx-dropdown-with-icon" />
          )} />
          <Column
            header={bindingHeader}
            body={(d) => {
              const bpTemplate = props[d.key]?.bindingPoint;
              if (Array.isArray(bpTemplate) && bpTemplate.length > 0) {
                const bpOptions = bpTemplate.map((o: any) => ({
                  label: o.state ?? o.path ?? '',
                  value: o.state ?? o.path ?? ''
                }));

                return (
                  <Dropdown
                    value={d.row.bindingPoint ?? ''}            
                    options={bpOptions}                           
                    placeholder={bindingHeader}
                    className="ifx-dropdown-with-icon"
                    onChange={(e) =>
                      updateField(topic, d.key, { bindingPoint: e.value })
                    }
                    filter
                  />
                );
              }
              return (
                <InputText
                  placeholder={bindingHeader}
                  value={d.row.bindingPoint ?? ''}
                  className="ifx-input-text w-full"
                  onChange={(e) =>
                    updateField(topic, d.key, { bindingPoint: e.target.value })
                  }
                />
              );
            }}
          />

          <Column header="Accuracy" body={(d) => (
            <InputNumber value={d.row.accuracy ?? 0} mode="decimal" minFractionDigits={0} maxFractionDigits={2}
              onValueChange={(e) =>
              updateField(topic, d.key, { accuracy: e.value ?? 0 })
              }
              inputClassName="ifx-input-number" />
          )} />
          <Column header="Unit" body={(d) => (
            <Dropdown value={d.row.unit ?? props[d.key]?.unit ?? ''} options={unitOptions}
              onChange={(e) =>
                updateField(topic, d.key, { conversionUnit: e.value })
              }
              className="ifx-dropdown-with-icon" filter/>
          )} />
         <Column
            headerStyle={{ width: '3em' }}
            body={(d) => {
              const isTemplate = !!props[d.key];
              return (
                <img
                  src={
                    isTemplate
                      ? '/button_icons/math-blue.svg'
                      : '/button_icons/math-grey.svg'
                  }
                  alt="math-icon"
                  className="cell-icon-code"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onOpenEditor(topic, d.key)}
                />
              );
            }}
          />

        </DataTable>
        <div className="text-center my-2">
          <Button icon="pi pi-plus" label="Add Custom Data Point"
            className="global-button is-grey add-custom-live-data"
            onClick={() => {
              setDlgTopic(topic);         
              setAddDlgVisible(true);      
            }}
            
            />
        </div>
      </div>
    );
  };
  const footer = (
    <div className="sub-schema-all-footer -mt-2">
      <Button className="global-button is-grey" onClick={handleDialogHide} >
        <span>Discard</span>
        <img src="/button_icons/cancel-circle.svg" alt="Cancel" />
      </Button>
      <Button
        className="ifx-global-button"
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
      <Dialog
        header={dpcHeader}      
        visible={editorOpen}
        footer={footer}
        modal
        dismissableMask
        closeOnEscape
        style={{ width: '50vw' }}
        onShow={handleDialogShow}  
        onHide={handleDialogHide}
      >
        <div
          ref={quillContainerRef}
          style={{ height: '150px' }}
        />
      </Dialog>
      <AddCustomDataPointDialog
        visible={addDlgVisible}
        onHide={() => setAddDlgVisible(false)}
        onSave={handleAddCustom}
        unitOptions={unitOptions}  
        data_type_options={DATA_TYPE_OPTIONS}
      />

    </>
   
  );
};

export default LiveDataSection;
