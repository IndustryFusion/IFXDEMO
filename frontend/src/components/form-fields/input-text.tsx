import Image from "next/image";
import "../../styles/form-fields/input-field.css";
import { InputText } from "primereact/inputtext";
import { useState } from "react";

type InputElementProps = {
  id: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
};

export default function InputElement({ id, value, placeholder, onChange }: InputElementProps) {
  const [inputValue, setInputValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);

  const handleInputChange = (e: any) => {
    setInputValue(e.target.value);
  };

  const handleReset = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    event.preventDefault();
    setInputValue('');
    onChange(''); 
  };

  const handleSave = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    event.preventDefault();
    onChange(inputValue); 
    setIsFocused(false);
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = (e: any) => {
    if (e.relatedTarget && (e.relatedTarget.className.includes("custom_input_reset") || e.relatedTarget.className.includes("custom_input_save"))) {
      return;
    }
    setIsFocused(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  };

  return (
    <div className="custom_input_wrapper">
      <InputText
        className="custom_input"
        value={inputValue}
        placeholder={placeholder}
        id={id}
        onChange={handleInputChange}
        onFocus={handleFocus} 
        onBlur={handleBlur} onKeyDown={handleKeyDown}
      />
      {(isFocused && inputValue) && (
        <div className="custom_input_actions">
          <button className="custom_input_reset" onClick={handleReset}>
            <Image src="/form_icons/close_icon.svg" width={16} height={16} alt="Reset" />
          </button>
          <button className="custom_input_save" onClick={handleSave}>
            <Image src="/form_icons/save_icon.svg" width={16} height={16} alt="Save" />
          </button>
        </div>
      )}
    </div>
  );
}
