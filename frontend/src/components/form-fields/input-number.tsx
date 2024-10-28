import { InputNumber } from "primereact/inputnumber";
import "../../styles/form-fields/input-number.css";
import { useState, useEffect } from "react";
import Image from "next/image";

type InputNumberElementProps = {
    id: string;
    value: number;
    placeholder: string;
    suffix: string;
    onChange: (value: number) => void;
};

export default function InputNumberElement({
    id,
    value,
    placeholder,
    suffix,
    onChange,
}: InputNumberElementProps) {
    const [inputValue, setInputValue] = useState<number | null>(value);
    const [isFocused, setIsFocused] = useState(false);

    useEffect(() => {
        setInputValue(value);
    }, [value]);

    const handleInputChange = (e: any) => {
        const newValue = e.value !== null ? e.value : null;
        setInputValue(newValue);
        onChange(newValue);
    };

    const handleReset = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        event.preventDefault();
        setInputValue(0);
        onChange(0);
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

    return (
        <div className="custom_input_wrapper">
            <InputNumber
                id={id}
                placeholder={placeholder}
                value={inputValue}
                suffix={suffix}
                className="custom_number_input"
                onFocus={handleFocus}
                onBlur={handleBlur}
                onChange={handleInputChange}
            />
            {isFocused && (inputValue !== null && inputValue !== 0) && (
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
