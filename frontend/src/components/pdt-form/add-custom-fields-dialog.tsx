import React, { useState } from 'react';
import { Dialog }   from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Button }    from 'primereact/button';
import { Calendar }  from 'primereact/calendar';
import '@/styles/pdt-form/custom-field-dialog.css';
import { Checkbox } from 'primereact/checkbox';
import {AnimateOnShow} from "./animation"

type RadioProps = {
  id: string;
  name: string;
  value: string | boolean;
  checked: boolean;
  onChange: (value: any) => void;
  label: string;
};

const CustomRadio: React.FC<RadioProps> = ({
  id, name, value, checked, onChange, label
}) => (
  <div className="custom-radio-wrapper" onClick={() => onChange(value)}>
    <input
      id={id}
      name={name}
      type="radio"
      className="custom-radio-hidden"
      checked={checked}
      onChange={() => onChange(value)}
    />
    <span className={`type-radio ${checked ? 'checked' : ''}`} />
    <label htmlFor={id}>{label}</label>
  </div>
);


const propertyTypes = [
  { key: 'numeric',     label: 'Numeric',      example: 'Min Value -15°C / Max Value 25°C' },
  { key: 'string',      label: 'String',       example: 'Lorem Ipsum, 32 Orour' },
  { key: 'text',        label: 'Text Field',   example: 'Simple / Rich' },
  { key: 'datetime',    label: 'Date and time',example: '13-06-2005 04:34:53' },
  { key: 'boolean',     label: 'Boolean',      example: 'True / False' },
  { key: 'attachments', label: 'Attachments', example: 'PDF / Image' },
  { key: 'enum',        label: 'Enumeration',  example: 'MyValue.01 / MyValue.02' },
  { key: 'description', label: 'Description',  example: 'Long rich text...' }
];


const CustomFieldDialog = ({ visible, onHide, onSave }) => {

  const [selectedType, setSelectedType] = useState('');
  const [label,        setLabel]        = useState('');
  const [content,      setContent]      = useState('');

  /* numeric */
  const [minValue, setMinValue] = useState('');
  const [maxValue, setMaxValue] = useState('');
  const [unit,     setUnit]     = useState('°C');
  const [useUnit,  setUseUnit]  = useState(false);
  const [selectedMinMax, setSelectedMinMax] = useState<'min'|'max'|''>('');

  /* text */
  const [textMode, setTextMode] = useState<'simple'|'rich'>('simple');

  /* datetime */
  const [dtFormat,  setDtFormat]  = useState<'date'|'datetime'>('date');
  const [dateValue, setDateValue] = useState<Date | null>(null);

  /* boolean */
  const [boolVal, setBoolVal] = useState(true);

  /* string */
  const [stringValue, setStringValue] = useState('');

  /* attachments */
  const [attachFormat, setAttachFormat] = useState<'image'|'pdf'>('image');

  /* enumeration */
  const [enumDataType,   setEnumDataType]   = useState<'string'|'numeric'>('string');
  const [enumSelectMode, setEnumSelectMode] = useState<'multi'|'single'>('multi');
  const [enumOptions,    setEnumOptions]    = useState<string[]>(['']);

  /* description */
  const [descriptionContent, setDescriptionContent] = useState('');


  const resetContent = () => {
    setContent('');
    setMinValue('');
    setMaxValue('');
    setDateValue(null);
    setBoolVal(true);
    setStringValue('');
  };

  const handleTypeSelect = (key: string) => {
    setSelectedType(key);
    resetContent();
  };

  const handleSave = () => {
    if (!selectedType || !label.trim()) return;
    const payload: any = { type: selectedType, label: label.trim(), content };

    switch (selectedType) {
      case 'numeric':
        payload.numeric = { minValue, maxValue, unit };
        break;
      case 'text':
        payload.textField = { mode: textMode };
        break;
      case 'datetime':
        payload.dateTime = { format: dtFormat, value: dateValue };
        break;
      case 'boolean':
        payload.boolean = { value: boolVal };
        break;
      case 'attachments':
        payload.attachments = { format: attachFormat };
        break;
      case 'enum':
        payload.enumeration = {
          dataType: enumDataType,
          mode    : enumSelectMode,
          options : enumOptions
        };
        break;
      case 'description':
        payload.description = { html: descriptionContent };
        break;
    }
    onSave(payload);
  };



  const renderNumericConfig = () => (
    <>
      <p className="dialog-subtitle">Numeric</p>

      <div className="numeric-config-row">
        <CustomRadio
          id="rbMin"
          name="minMax"
          value="min"
          checked={selectedMinMax === 'min'}
          onChange={setSelectedMinMax}
          label="Min Value"
        />
        <CustomRadio
          id="rbMax"
          name="minMax"
          value="max"
          checked={selectedMinMax === 'max'}
          onChange={setSelectedMinMax}
          label="Max Value"
        />
      </div>

      <div className="unit-row">
        {useUnit ? (
          <img
            src="/button_icons/checkbox active.svg"
            alt="Unit enabled"
            className="unit-checkbox-img mt-2"
            onClick={() => setUseUnit(false)}
          />
        ) : (
          <Checkbox
            inputId="chkUseUnit"
            checked={useUnit}
            className="unit-checkbox-img mt-2"
            onChange={e => setUseUnit(e.checked!)}
          />
        )}

        <label className="unit-text" htmlFor="unit-input">Unit</label>
        <InputText
          id="unit-input"
          className="unit-input"
          value={unit}
          onChange={e => setUnit(e.target.value)}
          disabled={!useUnit}
        />
      </div>
    </>
  );



  const renderAttachmentsConfig = () => (
    <>
      <p className="dialog-subtitle">Attachments</p>
      <div className="radio-row">
        <CustomRadio
          id="attachImage"
          name="attachFormat"
          value="image"
          checked={attachFormat === 'image'}
          onChange={setAttachFormat}
          label="Image"
        />
        <CustomRadio
          id="attachPDF"
          name="attachFormat"
          value="pdf"
          checked={attachFormat === 'pdf'}
          onChange={setAttachFormat}
          label="PDF"
        />
      </div>
    </>
  );

  const renderStringConfig = () => (
    <>
      <p className="dialog-subtitle">String</p>
      <div className="string-config-row">
        <InputText
          id="txtString"
          placeholder="Enter text"
          className="string-config-input"
          value={stringValue}
          onChange={e => setStringValue(e.target.value)}
        />
      </div>
    </>
  );

  const renderEnumConfig = () => (
    <>
      <p className="dialog-subtitle">Enumeration</p>
      <div className="radio-row">
        <CustomRadio
          id="enumString"
          name="enumType"
          value="string"
          checked={enumDataType === 'string'}
          onChange={setEnumDataType}
          label="String"
        />
        <CustomRadio
          id="enumNumeric"
          name="enumType"
          value="numeric"
          checked={enumDataType === 'numeric'}
          onChange={setEnumDataType}
          label="Numeric"
        />
      </div>
      <div className="radio-row">
        <CustomRadio
          id="enumMulti"
          name="enumMode"
          value="multi"
          checked={enumSelectMode === 'multi'}
          onChange={setEnumSelectMode}
          label="Multi select"
        />
        <CustomRadio
          id="enumSingle"
          name="enumMode"
          value="single"
          checked={enumSelectMode === 'single'}
          onChange={setEnumSelectMode}
          label="Single select"
        />
      </div>
    </>
  );

  const renderDescriptionConfig = () => (
    <>
      <p className="dialog-subtitle">Description</p>
      <p className="example-text">Allows up to 2000 characters, rich formatting.</p>
    </>
  );

  const renderTextConfig = () => (
    <>
      <p className="dialog-subtitle">Text Field Mode</p>
      <div className="radio-row">
        <CustomRadio
          id="txtSimple"
          name="txtMode"
          value="simple"
          checked={textMode === 'simple'}
          onChange={setTextMode}
          label="Simple Text"
        />
        <CustomRadio
          id="txtRich"
          name="txtMode"
          value="rich"
          checked={textMode === 'rich'}
          onChange={setTextMode}
          label="Rich Text"
        />
      </div>
    </>
  );

  const renderDateTimeConfig = () => (
    <>
      <p className="dialog-subtitle">Date & Time Format</p>
      <div className="radio-row">
        <CustomRadio
          id="fmtDate"
          name="dtFmt"
          value="date"
          checked={dtFormat === 'date'}
          onChange={setDtFormat}
          label="DD-MM-YYYY"
        />
        <CustomRadio
          id="fmtDateTime"
          name="dtFmt"
          value="datetime"
          checked={dtFormat === 'datetime'}
          onChange={setDtFormat}
          label="DD-MM-YYYY HH:MM:SS"
        />
      </div>
    </>
  );

  const renderBooleanConfig = () => (
    <>
      <p className="dialog-subtitle">Boolean Value</p>
      <div className="radio-row">
        <CustomRadio
          id="boolTrue"
          name="boolVal"
          value={true}
          checked={boolVal === true}
          onChange={() => setBoolVal(true)}
          label="True"
        />
        <CustomRadio
          id="boolFalse"
          name="boolVal"
          value={false}
          checked={boolVal === false}
          onChange={() => setBoolVal(false)}
          label="False"
        />
      </div>
    </>
  );

  const footer = (
    <div className="sub-schema-all-footer -mt-2">
      <Button className="global-button is-grey" onClick={onHide}>
        <span>Discard</span>
        <img src="/button_icons/cancel-circle.svg" alt="Cancel" />
      </Button>
      <Button
        className="global-button"
        onClick={handleSave}
        disabled={!selectedType || !label.trim()}
      >
        <span>Add Custom Field</span>
      </Button>
    </div>
  );

  return (
    <Dialog
      header={
        <div className="custom-dialog-header">
          <span className="dialog-title">Add Custom Field</span>
        </div>
      }
      visible={visible}
      onHide={onHide}
      footer={footer}
      breakpoints={{ '960px': '90vw' }}
      style={{ width: '50rem' }}
      className="custom-field-dialog"
      modal
    >
      {/* Property Select */}
      <p className="dialog-subtitle">Select Field Property</p>
      <div
        className="property-grid"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}
      >
        {propertyTypes.map(({ key, label, example }) => (
          <div
            key={key}
            className={`property-type-box ${selectedType === key ? 'selected' : ''}`}
            onClick={() => handleTypeSelect(key)}
          >
            <div className="property-type-header">
              <span className={`type-radio ${selectedType === key ? 'checked' : ''}`} />
              <span>{label}</span>
            </div>
            <div className="property-type-body">
              <span className="example-label">Example:</span>
              <span className="example-text">{example}</span>
            </div>
          </div>
        ))}
      </div>

      {[
        ['numeric', renderNumericConfig],
        ['string', renderStringConfig],
        ['text', renderTextConfig],
        ['datetime', renderDateTimeConfig],
        ['boolean', renderBooleanConfig],
        ['attachments', renderAttachmentsConfig],
        ['enum', renderEnumConfig],
        ['description', renderDescriptionConfig]
      ].map(([key, renderFn]) => (
        <AnimateOnShow show={selectedType === key} key={key}>
          {selectedType === key && (renderFn as Function)()}
        </AnimateOnShow>
      ))}



      {/* Field Preview */}
      <p className="dialog-subtitle">Field Preview</p>
      <div className="field-preview-grid1">
        {/* Label Preview */}
        <div className="field-preview-item">
          <label>Property Label</label>
          <InputText
            className="w-full field-preview-input-Text"
            placeholder="Enter your Property Label"
            value={label}
            onChange={e => setLabel(e.target.value)}
          />
        </div>

      
        {selectedType === 'numeric' && (
          <>

            <div className="field-preview-item -mt-1">
              <div className="numeric-preview-row">
                {/* Min */}
                <div className="numeric-input-block">
                  <label>
                    Min Value<span className="required-asterisk">*</span>
                  </label>
                  <InputText
                    className="numeric-input field-preview-input-Text"
                    placeholder="Min"
                    value={minValue}
                    onChange={e => setMinValue(e.target.value)}
                  />
                </div>
                {/* Max */}
                <div className="numeric-input-block">
                  <label>
                    Max Value<span className="required-asterisk">*</span>
                  </label>
                  <InputText
                    className="numeric-input field-preview-input-Text"
                    placeholder="Max"
                    value={maxValue}
                    onChange={e => setMaxValue(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </>
        )}



        {selectedType === 'boolean' && (
          <div className="field-preview-item boolean-preview">
            <label>Property Content</label>
            <CustomRadio
              id="previewBool"
              name="previewBool"
              value={true}
              checked={boolVal}
              onChange={() => setBoolVal(!boolVal)}
              label=""
            />
            <InputText
              className="field-preview-input-Text"
              placeholder="Property Content"
              value={content}
              onChange={e => setContent(e.target.value)}
            />
          </div>
        )}

        {selectedType === 'attachments' && (
          <div className="field-preview-item">
            <label>Property Content</label>
            <InputText
              className="w-full field-preview-input-Text"
              placeholder="Property Content"
              value={content}
              onChange={e => setContent(e.target.value)}
            />
          </div>
        )}

        {selectedType === 'enum' && (
          <div className="field-preview-item enum-preview">
            <label>Property Content</label>
            {enumOptions.map((opt, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '4px' }}>
                <InputText
                  value={opt}
                  className="flex-1 field-preview-input-Text"
                  placeholder={`Option ${idx + 1}`}
                  onChange={e => {
                    const arr = [...enumOptions];
                    arr[idx] = e.target.value;
                    setEnumOptions(arr);
                  }}
                />
                {enumOptions.length > 1 && (
                  <Button
                    icon="pi pi-trash"
                    className="p-button-text p-button-danger p-button-sm"
                    onClick={() => setEnumOptions(enumOptions.filter((_, i) => i !== idx))}
                  />
                )}
              </div>
            ))}
            <Button className="global-button" onClick={() => setEnumOptions([...enumOptions, ''])}>
              <img
                src="/button_icons/add-circle.svg"
                alt="Add"
                style={{ marginRight: '0.5rem' }}
              />
              Add Field
            </Button>
          </div>
        )}

        {selectedType === 'description' && (
          <div className="field-preview-item description-preview">
            <label>Property Content</label>
            <img
              src="/pdt-form/input%20fields%20%26%20dropdowns.svg"
              alt="Rich Text Editor Preview"
              className="w-full"
            />
          </div>
        )}

        {selectedType === 'string' && (
          <div className="field-preview-item">
            <label>Property Content</label>
            <InputText
              className="w-full field-preview-input-Text"
              placeholder="Property Content"
              value={content}
              onChange={e => setContent(e.target.value)}
            />
          </div>
        )}

        {selectedType === 'text' && (
          <div className="field-preview-item">
            <label>Property Content</label>
            {textMode === 'rich' ? (
              <img
                src="/pdt-form/input%20fields%20%26%20dropdowns.svg"
                alt="Rich Preview"
                className="w-full"
              />
            ) : (
              <InputText
                className="w-full field-preview-input-Text"
                placeholder="Property Content"
                value={content}
                onChange={e => setContent(e.target.value)}
              />
            )}
          </div>
        )}

        {selectedType === 'datetime' && (
          <div className="field-preview-item">
            <label>Property Content</label>
            <Calendar
              value={dateValue}
              onChange={e => setDateValue(e.value)}
              showIcon
              className="w-full field-preview-input-Text"
              showTime={dtFormat === 'datetime'}
              dateFormat="dd-mm-yy"
            />
          </div>
        )}
      </div>
    </Dialog>
  );
};

export default CustomFieldDialog;
