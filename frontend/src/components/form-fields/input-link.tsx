import { InputText } from "primereact/inputtext";
import "../../styles/form-fields/input-link.css";
import Image from "next/image";
import { useState } from "react";

type inputLinkElementProps = {
    id: string;
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
};

export default function InputLinkElement({ id, value, placeholder, onChange }: inputLinkElementProps) {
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

    return (
        <div className="custom_input_wrapper link_field">
            <label className="link_component_label" htmlFor={id}>https://</label>
            <InputText
                className="custom_input_link"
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
                    <div className="custom_input_save">
                        <Image src="/form_icons/save_icon.svg" width={16} height={16} alt="Save" />
                    </div>
                </div>
            )}
        </div>
    )
}