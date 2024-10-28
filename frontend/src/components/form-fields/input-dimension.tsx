import Image from "next/image";
import "../../styles/form-fields/input-dimension.css";
import { useState } from "react";
import { InputNumber } from "primereact/inputnumber";

interface Dimensions {
  length: number | null;
  width: number | null;
  height: number | null;
}

type DimensionInputProps = {
  dimensions: Dimensions;
  onChange: (dimensions: Dimensions) => void;
};

export default function InputDimension({ dimensions, onChange }: DimensionInputProps) {
  const [currentDimensions, setCurrentDimensions] = useState<Dimensions>(dimensions);
  const [isFocused, setIsFocused] = useState(false);

  const handleInputChange = (value: number | null | undefined, dimensionType: keyof Dimensions) => {
    const updatedValue = value ?? null;
    const updatedDimensions = { ...currentDimensions, [dimensionType]: updatedValue };
    setCurrentDimensions(updatedDimensions);
    onChange(updatedDimensions);
  };

  const handleReset = () => {
    const resetDimensions: Dimensions = { length: null, width: null, height: null };
    setCurrentDimensions(resetDimensions);
    onChange(resetDimensions);
  };

  const handleFocus = () => setIsFocused(true);

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsFocused(false);
    }
  };

  return (
    <div className="custom_input_wrapper dimension_input" onBlur={handleBlur}>
      <InputNumber
        className="dimension_input"
        value={currentDimensions.length}
        placeholder="Length"
        onChange={(e) => handleInputChange(e.value, "length")}
        onFocus={handleFocus}
        min={0}
        useGrouping={false}
      />
      <span>x</span>
      <InputNumber
        className="dimension_input"
        value={currentDimensions.width}
        placeholder="Width"
        onChange={(e) => handleInputChange(e.value, "width")}
        onFocus={handleFocus}
        min={0}
        useGrouping={false}
      />
      <span>x</span>
      <InputNumber
        className="dimension_input"
        value={currentDimensions.height}
        placeholder="Height"
        onChange={(e) => handleInputChange(e.value, "height")}
        onFocus={handleFocus}
        min={0}
        useGrouping={false}
      />
      <span>mm</span>

      {isFocused && (currentDimensions.length || currentDimensions.width || currentDimensions.height) && (
        <div className="custom_input_actions">
          <button className="custom_input_reset" onClick={handleReset}>
            <Image src="/form_icons/close_icon.svg" width={16} height={16} alt="Reset" />
          </button>
          <div className="custom_input_save">
            <Image src="/form_icons/save_icon.svg" width={16} height={16} alt="Save" />
          </div>
        </div>
      )}
    </div>
  );
}
