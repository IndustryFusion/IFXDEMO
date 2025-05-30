import React, { useRef, useState, useEffect } from 'react';
import { Dialog }   from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import '@/styles/pdt-form/live-data-add-data-point.css';

export type SingleRow = { spType: string; spIndex: string; spText: string };
export type MultiRow  = { label: string;  value: string };

interface Props {
  visible: boolean;
  onHide: () => void;
  onSave: (payload: {
    dataName:    string;
    dataType:    string | null;
    singleRows:  SingleRow[];
    multiRows:   MultiRow[];
    accuracy:    string | null;
    unit:        string | null;
  }) => void;
  initialData: Partial<{
    dataName:    string;
    dataType:    string | null;
    singleRows:  SingleRow[];
    multiRows:   MultiRow[];
    accuracy:    string | null;
    unit:        string | null;
  }> | null;
  unitOptions:        { label: string; value: string }[];
  data_type_options:  { label: string; value: string }[];
}

const makeBlankSingle = (): SingleRow => ({ spType: '', spIndex: '', spText: '' });
const makeBlankMulti  = (): MultiRow  => ({ label: '', value: '' });

const ADD_SENTINEL = '__add_placeholder__' as const;
const PATH_MODE_OPT = [
  { label: 'Add',         value: ADD_SENTINEL, disabled: true },
  { label: 'Single Path', value: 'single' },
  { label: 'Multi Path',  value: 'multi'  }
] as const;


const extractInitialSingles = (data: Props['initialData']): SingleRow[] =>
  Array.isArray(data.singleRows) && data.singleRows.length
    ? data.singleRows
    : [makeBlankSingle()];

export default function AddCustomDataPointDialog({
  visible,
  onHide,
  onSave,
  unitOptions,
  data_type_options,
  initialData
}: Props) {

  const [dataName,     setDataName]     = useState('');
  const [dataType,     setDataType]     = useState<string | null>(null);
  const [singleRows,   setSingleRows]   = useState<SingleRow[]>([makeBlankSingle()]);
  const [multiRows,    setMultiRows]    = useState<MultiRow[]>([]);
  const [accuracy,     setAccuracy]     = useState<string | null>(null);
  const [unit,         setUnit]         = useState<string | null>(null);
  const [selectedMode, setSelectedMode] = useState<'single' | 'multi' | null>(null);
  const [selected,     setSelected]     = useState<typeof ADD_SENTINEL>(ADD_SENTINEL);
  const lastAddedRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!visible) return;

    if (initialData) {
      setDataName(initialData.dataName ?? '');
      setDataType(initialData.dataType ?? null);
      setSingleRows(extractInitialSingles(initialData));
      setMultiRows(initialData.multiRows ?? []);
      setAccuracy(initialData.accuracy ?? null);
      setUnit(initialData.unit ?? null);
      setSelectedMode((initialData.multiRows?.length ?? 0) > 0 ? 'multi' : 'single');
    } else {
      setDataName('');
      setSelectedMode(null);
      setDataType(null);
      setSingleRows([]);
      setMultiRows([]);
      setAccuracy(null);
      setUnit(null);
      setSelectedMode(null);
      setSelected(ADD_SENTINEL);
    }
  }, [visible, initialData]);


  const handlePathSelection = (mode: 'single' | 'multi') => {
    setSelectedMode(mode);
    setSelected(ADD_SENTINEL);
    if (mode === 'single') {
      setSingleRows(rows => [...rows, makeBlankSingle()]);
      setMultiRows([]);
    } else {
      setMultiRows(rows => [...rows, makeBlankMulti()]);
      setSingleRows([]);
    }
  };
  const onSelect = (val: typeof ADD_SENTINEL | 'single' | 'multi') => {
    if (val !== ADD_SENTINEL) handlePathSelection(val);
  };


  useEffect(() => {
    if (lastAddedRef.current) {
      lastAddedRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      lastAddedRef.current = null;
    }
  }, [singleRows, multiRows]);


  return (
    <Dialog
      visible={visible}
      onHide={onHide}
      header={
        <div className="acd-header">
          <span className="title">{initialData ? 'Edit Custom Field' : 'Add Custom Field'}</span>
          <span className="global-pill-input">Custom</span>
        </div>
      }
      footer={
        <div className="sub-schema-all-footer -mt-2">
          <Button className="global-button is-grey" onClick={onHide}>
            <span>Discard</span>
            <img src="/button_icons/cancel-circle.svg" alt="Cancel" />
          </Button>
          <Button
            className="global-button"
            onClick={() => onSave({ dataName, dataType, singleRows, multiRows, accuracy, unit })}
          >
            <span>Save</span>
          </Button>
        </div>
      }
      style={{ width: '40vw', maxHeight: '80vh' }}
      className="acd-dialog"
      modal
      dismissableMask
      closeOnEscape
    >

      <div className="acd-grid">
        <div className="col">
          <label>Data Name</label>
          <InputText
            className="ifx-input-text"
            value={dataName}
            onChange={e => setDataName(e.target.value)}
            placeholder="Enter Custom Data Point Name"
          />
        </div>
        <div className="col">
          <label>Data Type</label>
          <Dropdown
            className="ifx-dropdown-with-icon"
            filter
            value={dataType}
            options={data_type_options}
            onChange={e => setDataType(e.value)}
            placeholder="Select Type"
          />
        </div>
      </div>


      <div className="acd-grid single gap-2">
        <label>Communication Variable</label>
        <div className='global-button dropdown is-grey'>
        <Dropdown
        style={{width: '35px', paddingBlock: '5px'}}
          value={selected}
          options={PATH_MODE_OPT}
          onChange={e => onSelect(e.value)}
          dropdownIcon={null}
          // className="ifx-dropdown-with-icon add-btn-live-data-custom-data"
          panelClassName="global_dropdown_panel"
          itemTemplate={opt =>
            opt.value === ADD_SENTINEL
              ? null
              : <span className="add-live-data-label">{opt.label}</span>
          }
          valueTemplate={() => (
            <div className="add-caption flex align-items-center gap-2">
              <img src="/button_icons/add-01.svg" alt="Add" />
              <span className="add-live-data-label"></span>
            </div>
          )}
        />
        {/* <img src="/button_icons/add-01.svg" alt="Add" /> */}
        </div>
      </div>
      {selectedMode === null && (
        <div className="acd-grid cv-one-col">
          <InputText
            className="ifx-input-text w-full"
            placeholder="eg: ns=2;s=Device1.DataPoint2"
          />
        </div>
      )}
      {/* Single Path Inputs */}
      {selectedMode === 'single' && singleRows.map((row, i) => (
        <div
          className="acd-grid cv-three-cols"
          key={i}
          ref={i === singleRows.length - 1 ? lastAddedRef : undefined}
        >
          <InputText
            className="ifx-input-text"
            placeholder={`Option ${i + 1}`}
            value={row.spType}
            onChange={e => {
              const copy = [...singleRows];
              copy[i].spType = e.target.value;
              setSingleRows(copy);
            }}
          />
          <InputText
            className="ifx-input-text"
            placeholder="Value Map"
            value={row.spIndex}
            onChange={e => {
              const copy = [...singleRows];
              copy[i].spIndex = e.target.value;
              setSingleRows(copy);
            }}
          />
          <InputText
            className="ifx-input-text"
            placeholder="eg. Device1.dataPoint1"
            value={row.spText}
            onChange={e => {
              const copy = [...singleRows];
              copy[i].spText = e.target.value;
              setSingleRows(copy);
            }}
          />
          <Button
            className="remove-btn-live-custom-data"
            onClick={() => {
              setSingleRows(rows => rows.filter((_, idx) => idx !== i));
            }}
          >
            <img src="/button_icons/cancel-circle.svg" alt="Remove" />
          </Button>
        </div>
      ))}

      {/* Multi Path Inputs */}
      {selectedMode === 'multi' && multiRows.map((row, i) => (
        <div
          className="acd-grid cv-two-cols"
          key={i}
          ref={i === multiRows.length - 1 ? lastAddedRef : undefined}
        >
          <InputText
            className="ifx-input-text"
            placeholder={`Option ${i + 1}`}
            value={row.label}
            onChange={e => {
              const copy = [...multiRows]; copy[i].label = e.target.value; setMultiRows(copy);
            }}
          />
          <InputText
            className="ifx-input-text"
            placeholder="e.g. Device.Datapoint"
            value={row.value}
            onChange={e => {
              const copy = [...multiRows]; copy[i].value = e.target.value; setMultiRows(copy);
            }}
          />
          <Button
            className="remove-btn-live-custom-data"
            onClick={() => setMultiRows(r => r.filter((_, idx) => idx !== i))}
          >
            <img src="/button_icons/cancel-circle.svg" alt="Remove" />
          </Button>
        </div>
      ))}

      {/* Accuracy & Unit */}
      <div className="acd-grid">
        <div className="col">
          <label>Accuracy</label>
          <InputNumber
            value={accuracy != null ? parseFloat(accuracy) : undefined}
            mode="decimal"
            minFractionDigits={0}
            maxFractionDigits={2}
            onValueChange={e => setAccuracy(e.value != null ? e.value.toString() : null)}
            inputClassName="ifx-input-number"
            placeholder="Enter accuracy"
          />
        </div>
        <div className="col">
          <label>Unit</label>
          <Dropdown
            className="ifx-dropdown-with-icon"
            filter
            value={unit}
            options={unitOptions}
            onChange={e => setUnit(e.value)}
            placeholder="Select or Enter"
          />
        </div>
      </div>
    </Dialog>
  );
}
 