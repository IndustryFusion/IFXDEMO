import Image from "next/image";
import "../../styles/form-fields/input-text.css";
import { InputText } from "primereact/inputtext";
import { useState } from "react";
import TranslationModal from "./translation-modal";

type InputElementProps = {
  id: string;
  value: string;
  name: string;
  placeholder: string;
  showTranslation?: boolean;
  onChange: (value: string) => void;
};

export default function InputElement({ id, value, name, placeholder, showTranslation, onChange }: InputElementProps) {
  const [inputValue, setInputValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);

  const handleInputChange = (e: any) => {
    setInputValue(e.target.value);
    onChange(e.target.value); 
  };

  const handleReset = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    event.preventDefault();
    setInputValue('');
    onChange(''); 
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
  const saveTranslations = (result: any) =>{
    console.log("result ", result);
    return
  }

  return (
    <div className="translation_field_wrapper">
      <div className="custom_input_wrapper">
      <InputText
        className="custom_input"
        value={inputValue}
        placeholder={placeholder}
        id={id} name={name}
        onChange={handleInputChange}
        onFocus={handleFocus} 
        onBlur={handleBlur} onKeyDown={handleKeyDown}
      />
      {(isFocused && inputValue) && (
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
    {showTranslation && (
        <TranslationModal  onSave={saveTranslations} name={name}/>
      )}
    </div>
  );
}
