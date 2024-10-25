import { Chips } from "primereact/chips";
import "../../styles/form-fields/multi-select.css";
import { useState } from "react";
import Image from "next/image";

type MultiSelectProps = {
    value: string[] | undefined;
    placeholder: string;
    onChange: (value: string[]) => void;
};

export default function MultiSelect({ value, placeholder, onChange }: MultiSelectProps) {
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
