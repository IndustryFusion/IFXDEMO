//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//   http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import React from 'react';
import { InputText } from 'primereact/inputtext';
import { InputNumber } from 'primereact/inputnumber';
import { Dropdown } from 'primereact/dropdown';
import { FileUpload } from 'primereact/fileupload';
import { Calendar } from 'primereact/calendar';
import { Property } from '../../interfaces/assetTypes';
import moment from 'moment';
import { handleChange, handleFocus, handleBlur, handleUpload } from "../../utility/form-util";
import { Toast } from 'primereact/toast';

interface RenderFieldProps {
  fieldKey: string;
  property: Property;
  formData: Record<string, any>;
  setFormData: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  focusedFields: Record<string, boolean>;
  setFocusedFields: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  fileUploadKey: number;
  setFileLoading: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  fileLoading: Record<string, boolean>;
  API_URL: string;
  toast: React.RefObject<Toast>;
  schema: any;
  assetCategory?: string;
}

const RenderField: React.FC<RenderFieldProps> = ({
  fieldKey,
  property,
  formData,
  setFormData,
  focusedFields,
  setFocusedFields,
  fileUploadKey,
  setFileLoading,
  fileLoading,
  API_URL,
  toast,
  schema,
  assetCategory,
}) => {
  const value = formData[fieldKey];
  const fieldClass = 'col-4';
  
  return (
    <div key={fieldKey} className={`p-field ${fieldClass} flex flex-column`}>
      {property?.title === 'Creation Date' && (
        <div key={fieldKey} className='p-field'>
          <label className='mb-2' htmlFor={fieldKey}>
            {property.title}
          </label>
          <br />
          <InputText
            id={fieldKey}
            className='p-inputtext-lg mt-2'
            style={{ width: '90%' }}
            value={moment().format('DD.MM.YYYY HH:mm:ss')}
            onChange={(e) => handleChange(fieldKey, e.target.value, setFormData, formData, schema)}
            onFocus={() => handleFocus(fieldKey, setFocusedFields)}
            onBlur={() => handleBlur(fieldKey, setFocusedFields)}
            readOnly={property.readOnly}
          />
        </div>
      )}
      {property.title === 'Year of manufacturing' && (
        <div key={fieldKey} className='p-field'>
          <label className='mb-2' htmlFor={fieldKey}>
            {property.title}
          </label>
          <br />
          <Calendar
            appendTo='self'
            value={value ? new Date(value) : null}
            className='p-inputtext-lg mt-2 '
            style={{ width: '60%'}}
            view='year'
            dateFormat='yy'
            onChange={(e) => {
              const selectedDate = String(e.value);
              const date = new Date(selectedDate);
              const options: Intl.DateTimeFormatOptions = { year: 'numeric' };
              const formattedDate = date.toLocaleString('en-US', options).replace(/\//g, '.');
              handleChange(fieldKey, formattedDate, setFormData, formData, schema);
            }}
          />
        </div>
      )}
      {property.title === 'Asset Category' && (
        <div key={fieldKey} className='p-field'>
          <label className='mb-2' htmlFor={fieldKey}>
            {property.title}
          </label>
          <br />
          <InputText
            id={fieldKey}
            value={assetCategory || ''}
            onChange={(e) => handleChange(fieldKey, e.target.value, setFormData, formData, schema)}
            onFocus={() => handleFocus(fieldKey, setFocusedFields)}
            onBlur={() => handleBlur(fieldKey, setFocusedFields)}
            readOnly={property.readOnly}
            className='p-inputtext-lg mt-2'
            style={{ width: '90%' }}
            placeholder={''}
          />
        </div>
      )}
      {property.type === 'string' && property.title !== 'Creation Date' && property.title !== 'Asset Category' && !property.enum && (
        <div key={fieldKey} className='p-field'>
          <label className='mb-2' htmlFor={fieldKey}>
            {property.title}
          </label>
          <br />
          {property.title === 'IFRIC Template ID' ? (
            <InputText
              id={fieldKey}
              value={property.default || ''}
              onChange={(e) => handleChange(fieldKey, e.target.value, setFormData, formData, schema)}
              onFocus={() => handleFocus(fieldKey, setFocusedFields)}
              onBlur={() => handleBlur(fieldKey, setFocusedFields)}
              readOnly={true}
              className='p-inputtext-lg mt-2'
              style={{ width: '90%' }}
              placeholder={''}
            />
          ) : (
            <InputText
              id={fieldKey}
              value={value || ''}
              onChange={(e) => handleChange(fieldKey, e.target.value, setFormData, formData, schema)}
              onFocus={() => handleFocus(fieldKey, setFocusedFields)}
              onBlur={() => handleBlur(fieldKey, setFocusedFields)}
              readOnly={property.readOnly}
              className='p-inputtext-lg mt-2'
              style={{ width: '90%' }}
              placeholder={''}
            />
          )}
        </div>
      )}
      {property.type === 'number' && property.title !== 'Year of manufacturing' && (
        <div key={fieldKey} className='p-field flex flex-column'>
          <label htmlFor={fieldKey}>
            {property.title}
            <span className='ml-1 text-gray-500'>({property.unit})</span>
          </label>
          <InputNumber
            id={fieldKey}
            value={value || ''}
            onChange={(e) => handleChange(fieldKey, e.value, setFormData, formData, schema)}
            className='p-inputtext-lg mt-2'
            style={{ width: '90%' }}
            onFocus={() => handleFocus(fieldKey, setFocusedFields)}
            onBlur={() => handleBlur(fieldKey, setFocusedFields)}
            readOnly={property.readOnly}
            placeholder={'0'}
          />
        </div>
      )}
      {((property.type === 'string' && property.enum) || (property.type === 'array' && property.enum)) && (
        <div key={fieldKey} className='p-field'>
          <label htmlFor={fieldKey}>{property.title}</label>
          <div className='asset-dropdown mt-1'>
          <Dropdown
            id={fieldKey}
            value={value}
            options={property.enum}
            onChange={(e) =>
              handleChange(fieldKey, e.value, setFormData, formData, schema)
            }
            className="p-inputtext-lg mt-2 "
            style={{ width: "90%" }}
            onFocus={() => handleFocus(fieldKey, setFocusedFields)}
            onBlur={() => handleBlur(fieldKey, setFocusedFields)}
            appendTo="self"
          />
          <img
            className="dropdown-icon-img"
            src="/dropdown-icon.svg"
            alt="dropdown-icon"
          />
          </div>
        </div>
      )}
      {property.type === 'object' && (
        <>
          <label htmlFor={fieldKey} style={{ fontSize: '0.9em' }}>
            {property.title}
          </label>
          {property.contentMediaType && (
            <div>
              <FileUpload
                key={fileUploadKey}
                name={fieldKey}
                mode='basic'
                accept={property.contentMediaType}
                maxFileSize={1000000}
                onSelect={(e) => handleUpload(e.files[0], fieldKey, setFileLoading, setFormData, formData, API_URL, toast)}
                className='p-inputtext-lg'
                style={{ background: '', width: '90% !important', marginTop: '1%' }}
                chooseLabel={formData[fieldKey] ? 'File Uploaded' : 'Upload File'}
              />
              {fileLoading[fieldKey] && <p>Loading...</p>}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default RenderField;
