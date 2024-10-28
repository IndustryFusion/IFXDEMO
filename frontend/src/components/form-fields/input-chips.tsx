import { Chips } from "primereact/chips";
import "../../styles/form-fields/input-chips.css";
import { useState } from "react";

type InputChipsProps = {
    value: string[] | undefined;
    placeholder: string;
    onChange: (value: string[]) => void;
};

export default function InputChips({ value, placeholder, onChange }: InputChipsProps) {
    const [selectedValues, setSelectedValues] = useState<string[] | undefined>(undefined);

    const handleChipsChange = (e: any) => {
        setSelectedValues(e.value);
        onChange(e.value); 
    };

    return (
        <div className="custom_multiselect_wrapper">
            <Chips
                value={selectedValues}
                onChange={handleChipsChange}
                placeholder={placeholder}
                className="custom_multi_select_field"
            />
        </div>
    );
}
