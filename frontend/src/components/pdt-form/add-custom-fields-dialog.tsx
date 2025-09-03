import React, { ReactNode, useEffect, useState } from 'react';
import { Dialog }    from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Button }    from 'primereact/button';
import { Calendar }  from 'primereact/calendar';
import { Checkbox }  from 'primereact/checkbox';
import '@/styles/pdt-form/custom-field-dialog.css';
import { AnimateOnShow } from './animation';
import { Editor } from 'primereact/editor';
import { InputTextarea } from 'primereact/inputtextarea';


type RadioProps = {
  id: string;
  name: string;
  value: string | boolean;
  checked: boolean;
  onChange: (value: any) => void;
  label: string;
};

const CustomRadio: React.FC<RadioProps> = ({
  id, name, value, checked, onChange, label,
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
type PropertyType = {
  key: string;
  label: string;
  example: ReactNode;
};

const propertyTypes: PropertyType[] = [
  {
    key: 'numeric',
    label: 'Numeric',
    example: (
      <div className="example-numeric">
        <div>
          <span className="example-numeric-label">Min Value</span>{' '}
          <span className="example-numeric-value">-15 °C</span> 
        </div>
        <div>
          <span className="example-numeric-label">Max Value</span>{' '}
          <span className="example-numeric-value">25°C</span> 
        </div>
      </div>
    )
  },
  {
    key: 'string',
    label: 'String',
    example: <span>Lorem Ipsum, 32 Orour</span>
  },
  {
    key: 'text',
    label: 'Text Field',
    example: (
      <div className="example-textfield">
        <div className="example-textfield-row">
          <span className="example-numeric-label">Simple</span>
          <span className="example-simple-text">Lorem ipsum </span>
        </div>
        <div className="example-textfield-row">
          <span className="example-numeric-label">Rich</span>
          <span className="example-rich-text"><strong>Lorem</strong> ipsum</span>
        </div>
      </div>
    )
  },
  
  {
    key: 'datetime',
    label: 'Date & Time',
    example: <span>13-06-2005 04:34:53</span>
  },
  {
    key: 'boolean',
    label: 'Boolean',
    example: (
      <div className="example-boolean">
        <div className="example-boolean-row">
          <img src="/button_icons/radio-active.svg" alt="selected" className="example-bool-icon" />
          <span>True</span>
        </div>
        <div className="example-boolean-row">
          <img src="/button_icons/radio-inactive.svg" alt="unselected" className="example-bool-icon" />
          <span>False</span>
        </div>
      </div>
    )
  },
  {
    key: 'attachments',
    label: 'Attachments',
    example: (
      <div className="example-attachments">
        <div><img src="/button_icons/document-attachment.svg" alt="PDF" /> PDF</div>
        <div><img src="/button_icons/image-03.svg" alt="Image" /> Image</div>
      </div>
    )
  },
  {
    key: 'enum',
    label: 'Enumeration',
    example: (
      <div className="example-enum">
        <div><span className="example-enum-item">MyValue.01</span></div>
        <div><span className="example-enum-item">MyValue.02</span></div>
      </div>
    )
  }
];
interface Props {
  visible: boolean;
  onHide: () => void;
  onSave: (payload: any, mode: 'add' | 'edit') => void;
  initialData?: { key: string; prop: any };
}

const CustomFieldDialog: React.FC<Props> = ({ visible, onHide, onSave ,initialData}) => {
  const isEdit = Boolean(initialData);
  const [selectedType,     setSelectedType]     = useState('');
  const [label,            setLabel]            = useState('');
  const [labelDescription, setLabelDescription] = useState('');

  /* numeric */
  const [minValue, setMinValue]           = useState('');
  const [maxValue, setMaxValue]           = useState('');
  const [unit,     setUnit]               = useState('°C');
  const [useUnit,  setUseUnit]            = useState(false);
  const [selectedMinMax, setSelectedMinMax] = useState<'min' | 'max' | ''>('');

  /* text */
  const [textMode, setTextMode] = useState<'simple' | 'rich'>('simple');

  /* datetime */
  const [dtFormat,  setDtFormat]  = useState<'date' | 'datetime'>('date');
  const [dateValue, setDateValue] = useState<Date | null>(null);

  /* boolean */
  const [boolVal, setBoolVal] = useState(true);

  /* string / generic content */
  const [content,      setContent]      = useState('');
  const [stringValue,  setStringValue]  = useState('');

  /* attachments */
  const [attachFormat, setAttachFormat] = useState<'image' | 'pdf'>('image');

  /* enumeration */
  const [enumDataType,   setEnumDataType]   = useState<'string' | 'numeric'>('string');
  const [enumSelectMode, setEnumSelectMode] = useState<'multi' | 'single'>('multi');
  const [enumOptions,    setEnumOptions]    = useState<string[]>(['']);
  const [descriptionContent, setDescriptionContent] = useState<{ html: string }>({ html: '' });
  
  /* ---------------------------------------------------------------- */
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

  useEffect(() => {
    if (!visible) return;               

    if (!initialData) {
      setEnumDataType('string')
      setEnumSelectMode('multi')
      setEnumOptions([]);
      setSelectedType('');
      setLabel('');
      setLabelDescription('');
      resetContent();
      return;
    }

    const { key, prop } = initialData;


    setLabel(prop.title ?? key);
    setLabelDescription(prop.description ?? '');


    setSelectedType(prop.type);     
    
    if (prop.enum) {
      setSelectedType('enum');
      setEnumDataType(
        prop?.enumeration?.dataType === 'numeric' ? 'numeric' : 'string'
      );
      setEnumOptions(prop.enum);
      setEnumSelectMode(
        prop?.enumeration?.mode === 'single' ? 'single' : 'multi'
      );
    } else {
      switch (prop.type) {
        case 'number': {                 
          setSelectedType('numeric');
          if (prop?.unit) { setUnit(prop.unit); setUseUnit(true); }
          break;
        }
        case 'string': {

          if (prop.format === 'textarea') {
            setSelectedType('text');
            setTextMode(prop.maxLength === 5000 ? 'rich' : 'simple');
          } else {
            setSelectedType('string');
          }
          break;
        }
        case 'date':
          setSelectedType('datetime');
          setDtFormat(prop.format === 'datetime' ? 'datetime' : 'date');
          break;
        case 'boolean':
          setSelectedType('boolean');
          break;
        case 'object':                    
          setSelectedType('attachments');
          setAttachFormat(
            prop.contentMediaType === 'application/pdf' ? 'pdf' : 'image'
          );
          break;
        default:
          if (prop.enum) {
            setSelectedType('enum');
            setEnumDataType(
              prop?.enumeration?.dataType === 'numeric' ? 'numeric' : 'string'
            );
            setEnumOptions(prop.enum);
            setEnumSelectMode(
              prop?.enumeration?.mode === 'single' ? 'single' : 'multi'
            );
          }
      }
    }

    
  }, [visible, initialData]);

  const handleSave = () => {
    if (!selectedType || !label.trim()) return;
    const baseLabel = label.trim();
    // if numeric + a choice, append suffix
    const finalLabel =
      selectedType === 'numeric' && selectedMinMax
        ? `${baseLabel} ${selectedMinMax}`
        : baseLabel;
  
    const payload: any = {
      type: selectedType,
      label: finalLabel,
      labelDescription: labelDescription.trim(),
    };
    payload[`${finalLabel}_description`] = labelDescription.trim();
    console.log("payload",payload)
    switch (selectedType) {
      case 'numeric':
        payload.numeric = { minValue, maxValue, unit: useUnit ? unit : '' };
        break;
      case 'text':
        payload.format = 'textarea';
        payload.maxLength = textMode === 'rich' ? 5000 : 200;
        payload.textField = { mode: textMode };
        if (textMode === 'rich') {
          payload.textField.html = descriptionContent.html;
        }
        break;
      case 'datetime':
        payload.dateTime = { format: dtFormat, value: dateValue };
        break;
      case 'boolean':
        payload.boolean = { value: boolVal };
        payload.description = labelDescription.trim();
        break;
      case 'attachments':
        payload.contentMediaType =
             attachFormat === 'pdf'
               ? 'application/pdf'
              : 'image/*';
        break;
      case 'enum':
        payload.enumeration = {
          dataType: enumDataType,
          mode    : enumSelectMode,
          options : enumOptions,
        };
        break;
      case 'string':
        payload.enumeration = {
          dataType: enumDataType
        };
    }
    onSave(payload, isEdit ? 'edit' : 'add');
  };


  const renderNumericConfig = () => (
    <>
      <p className="dialog-subtitle">Numeric</p>

      <div className="numeric-config-row">
      <div className="radio-with-info">
        <CustomRadio
          id="rbMin"
          name="minMax"
          value="min"
          checked={selectedMinMax === 'min'}
          onChange={setSelectedMinMax}
          label="Min Value"
        />
        <img
          src="/button_icons/information-circle-grey.svg"
          alt="Info"
          className="info-icon-small"
        />
      </div>

      <div className="radio-with-info">
        <CustomRadio
          id="rbMax"
          name="minMax"
          value="max"
          checked={selectedMinMax === 'max'}
          onChange={setSelectedMinMax}
          label="Max Value"
        />
        <img
          src="/button_icons/information-circle-grey.svg"
          alt="Info"
          className="info-icon-small"
        />
      </div>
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
        <img
          src="/button_icons/information-circle-blue.svg"
          alt="Info"
          className="info-icon-small -ml-2"
        />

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
          value={"String"}
          readOnly={true}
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
    <div className="sub-schema-all-footer">
      <Button className="global-button is-grey" onClick={onHide}>
        <span>Discard</span>
        <img src="/button_icons/cancel-circle.svg" alt="Cancel" />
      </Button>
      <Button
        className="global-button"
        onClick={handleSave}
        disabled={!selectedType || !label.trim()}
      >
        <span>{isEdit ? 'Update' : 'Add'} Custom Field</span>
      </Button>
    </div>
  );

  return (
    <Dialog
      header={< ><span className="dialog-title">Add Custom Field</span> <span className="global-pill-input">Custom</span></>}
      visible={visible}
      onHide={onHide}
      footer={footer}
      breakpoints={{ '960px': '90vw' }}
      style={{ width: '50rem' }}
      className="custom-field-dialog"
      modal
      dismissableMask
      closeOnEscape
    >
      {/* ───── property picker ───── */}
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
              <span className="example-label mb-2">Example:</span>
              <span className="example-text">{example}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ───── per-type config section ───── */}
      {[
        ['numeric',     renderNumericConfig],
        ['string',      renderStringConfig],
        ['text',        renderTextConfig],
        ['datetime',    renderDateTimeConfig],
        // ['boolean',     renderBooleanConfig],
        ['attachments', renderAttachmentsConfig],
        ['enum',        renderEnumConfig],
      ].map(([key, renderFn]) => (
        <AnimateOnShow show={selectedType === key} key={key as string}>
          {selectedType === key && (renderFn as () => JSX.Element)()}
        </AnimateOnShow>
      ))}


      <p className="dialog-subtitle">Field Preview</p>
      <div className="field-preview-grid1">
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
         <div className="field-preview-item">
         <label>Property Content</label>
         <div className="numeric-preview-row">
           <label className='min-max-label'>
             {selectedMinMax === 'min' ? 'Min Value' : 'Max Value'}
           </label>
           <span className="global-required-asterisk -ml-3">*</span>
       
           <div className="input-with-unit">
             <InputText
               className="numeric-input field-preview-input-Text"
               placeholder={selectedMinMax === 'min' ? 'Min' : 'Max'}
               value={selectedMinMax === 'min' ? '-15' : '25'}
               readOnly
             />
             {useUnit && <span className="unit-inside">{unit}</span>}
           </div>
         </div>
       
       
          </div>
        )}

        {selectedType === 'boolean' && (
          <div className="field-preview-item boolean-preview">
            <label>Property Label Description</label>
            <div className="boolean-container">
              <Checkbox
                inputId="boolCheck"
                checked={boolVal}
                onChange={e => setBoolVal(e.checked!)}
                className='bool-check'
              />
              <InputTextarea
                className="field-preview-input-TextArea"
                placeholder="Is cooling unit present ?"
                value={labelDescription}
                onChange={e => setLabelDescription(e.target.value)}
              />
            </div>
          </div>
        )}

        
        {selectedType === 'attachments' && (
          <div className="field-preview-item">
            <label>Property Content</label>
            <div className="input-with-icon">
              <img
                src="/button_icons/file-upload.svg"
                alt="upload"
                className="upload-icon"
              />
              <InputText
                className="w-full field-preview-input-Text"
                value="Display Name Upload File"
                readOnly
              />
            </div>
          </div>
        )}

        {selectedType === 'enum' && (
          <div className="field-preview-item enum-preview">
            <label>Property Content</label>
            {enumOptions.map((opt, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '.5rem', marginBottom: 4 }}>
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
            <Button className="global-button add-field-enum" onClick={() => setEnumOptions([...enumOptions, ''])}>
              <img src="/button_icons/add-circle.svg" alt="Add" style={{ marginRight: '.5rem' }} />
              Add Field
            </Button>
          </div>
        )}

        {selectedType === 'string' && (
          <div className="field-preview-item">
            <label>Property Content</label>
            <InputText
              className="w-full field-preview-input-Text"
              placeholder="Property Content"
              value={"Brand Company Name"}
              onChange={e => setContent(e.target.value)}
              readOnly={true}
            />
          </div>
        )}

        {selectedType === 'text' && (
          <div className="field-preview-item">
            <label>Property Content</label>
            {textMode === 'rich' ? (
              // <img src='/pdt-form/inputfields&dropdowns.svg'></img>
            <Editor
              className="text-editor-dialog"
              value={"descriptionContent.html"}
              onTextChange={e => setDescriptionContent({ html: e.htmlValue })}
              readOnly={true}
            />
          ) : (
            <InputText
              className="w-full field-preview-input-Text"
              placeholder="Property Content"
              value={"Brand Company Address"}
              onChange={e => setDescriptionContent({ html: e.target.value })}
              readOnly={true}
            />
          )}
          </div>
        )}

        {selectedType === 'datetime' && (
          <div className="field-preview-item">
            <label>Property Content</label>
            <div className="calendar-preview-wrapper">
              <img
                src="/button_icons/calendar-02.svg"
                alt="calendar"
                className="calendar-preview-icon"
              />
              <InputText                className="w-full field-preview-input-Text"
                style={{ paddingLeft: '2rem' }}
                value={
                  dtFormat === 'date'
                    ? '13-06-2005'
                    : '13-06-2005 04:34:53'
                }
                readOnly
              />
            </div>
          </div>
        )}
        {selectedType !== 'boolean' && (
          <div className="field-preview-item">
            {!selectedType ? (
              <>
                <label>Property Content</label>
                <InputText
                  className="w-full field-preview-input-Text"
                  value="Property Content"
                  readOnly
                />
              </>
            ) : (
              <>
                <div className="label-desc-wrapper mb-2 mt-1">
                  <img
                    src="/button_icons/information-circle-grey.svg"
                    alt="info"
                    className="info-icon"
                  />
                  <label>Property Label Description</label>
                </div>
                <InputTextarea
                  className="field-preview-input-TextArea"
                  placeholder="Enter your Property Label Description"
                  value={labelDescription}
                  onChange={e => setLabelDescription(e.target.value)}
                />
              </>
            )}
          </div>
        )}

      </div>
    </Dialog>
  );
};

export default CustomFieldDialog;
