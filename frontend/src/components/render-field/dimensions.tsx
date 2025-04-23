
import React, { useState } from 'react';
import { InputNumber } from 'primereact/inputnumber';
import { Image } from 'primereact/image';
import "@/styles/render-field/dimensions.css";

interface DimensionsFieldProps {
  formData: Record<string, any>;
  setFormData: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  schema: any;
  handleChange: (fieldKey: string, value: any, setFormData: any, formData: any, schema: any) => void;
}

const DimensionsField: React.FC<DimensionsFieldProps> = ({
  formData,
  setFormData,
  schema,
  handleChange
}) => {
  const [isFocused, setIsFocused] = useState(false);
  
  const dimensions = {
    width: formData.width || null,
    height: formData.height || null,
    depth: formData.depth || null
  };

  const handleInputChange = (value: number | null | undefined, dimensionType: 'width' | 'height' | 'depth') => {
    const updatedValue = value ?? null;
    const newFormData = {
      ...formData,
      [dimensionType]: updatedValue
    };
    setFormData(newFormData);
    handleChange(dimensionType, updatedValue, setFormData, formData, schema);
  };

  const handleReset = () => {
    const resetFormData = {
      ...formData,
      width: null,
      height: null,
      depth: null
    };
    setFormData(resetFormData);
    ['width', 'height', 'depth'].forEach(dim => {
      handleChange(dim, null, setFormData, formData, schema);
    });
  };

  const handleFocus = () => setIsFocused(true);

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsFocused(false);
    }
  };

  return (
    <div className="custom-field-row">
      <label className="custom-field-label">
        Dimensions (W × H × D)
      </label>
      <div className="custom-field-input">
        <div className="custom_input_wrapper dimension_input" onBlur={handleBlur}>
          <InputNumber
            className="dimension_input"
            value={dimensions.width}
            placeholder="Width"
            onChange={(e) => handleInputChange(e.value, 'width')}
            onFocus={handleFocus}
            min={0}
            useGrouping={false}
          />
          <span>×</span>
          <InputNumber
            className="dimension_input"
            value={dimensions.height}
            placeholder="Height"
            onChange={(e) => handleInputChange(e.value, 'height')}
            onFocus={handleFocus}
            min={0}
            useGrouping={false}
          />
          <span>×</span>
          <InputNumber
            className="dimension_input"
            value={dimensions.depth}
            placeholder="Depth"
            onChange={(e) => handleInputChange(e.value, 'depth')}
            onFocus={handleFocus}
            min={0}
            useGrouping={false}
          />
          <span>mm</span>
          
          {isFocused && (dimensions.width || dimensions.height || dimensions.depth) && (
            <div className="custom_input_actions">
              <button className="custom_input_reset" onClick={handleReset}>
                <img
                  src="/render-form/close_icon.svg"
                  width={16}
                  height={16}
                  alt="Reset"
                />
              </button>
              <div className="custom_input_save">
                <img
                  src="/render-form/save_icon.svg"
                  width={16}
                  height={16}
                  alt="Save"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DimensionsField;