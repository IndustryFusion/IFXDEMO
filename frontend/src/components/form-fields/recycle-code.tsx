import Image from "next/image";
import "../../styles/form-fields/recycle-code.css";
import React, { useState } from "react";
import { InputNumber } from "primereact/inputnumber";
import { Dropdown } from "primereact/dropdown";

type RecyclingCode = {
    code: string;
    weight: number;
};

type RecyclingCodeListProps = {
    recycleCodeOptions: string[];
    initialCodes?: RecyclingCode[];
    onChange: (codes: RecyclingCode[]) => void;
};

export default function RecycleCodeElement({
    recycleCodeOptions,
    initialCodes = [],
    onChange,
}: RecyclingCodeListProps) {
    const [codes, setCodes] = useState<RecyclingCode[]>(initialCodes);

    const updateCodes = (newCodes: RecyclingCode[]) => {
        setCodes(newCodes);
        onChange(newCodes);
    };

    const handleAddCode = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        event.preventDefault();
        const newCodes = [...codes, { code: "", weight: 0 }];
        updateCodes(newCodes);
    };

    const handleRemoveCode = (index: number, event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        event.preventDefault();
        const newCodes = codes.filter((_, i) => i !== index);
        updateCodes(newCodes);
    };

    const handleCodeChange = (index: number, newCode: string) => {
        const newCodes = codes.map((item, i) =>
            i === index ? { ...item, code: newCode } : item
        );
        updateCodes(newCodes);
    };

    const handleWeightChange = (index: number, newWeight: number) => {
        const newCodes = codes.map((item, i) =>
            i === index ? { ...item, weight: newWeight } : item
        );
        updateCodes(newCodes);
    };

    return (
        <div>
            <div className="recycling-code-list">
                {codes.map((item, index) => (
                    <div key={index} className="recycling-code-item">
                        <Dropdown
                            className="recycle_dropdown"
                            options={recycleCodeOptions}
                            placeholder="Code"
                            value={item.code}
                            onChange={(e: any) => handleCodeChange(index, e.value || "")} panelClassName="recycle_dropdown_panel"
                        />
                        <InputNumber
                            value={item.weight}
                            placeholder="Weight"
                            suffix=" kg"
                            onChange={(e: any) =>
                                handleWeightChange(index, e.value ? parseFloat(e.value.toString()) : 0)
                            }
                            className="recycle_weight_input"
                        />
                        <button
                            className="remove_recycle_code_button"
                            onClick={(e) => handleRemoveCode(index, e)}
                        >
                            <Image src="/form_icons/close_icon.svg" width={16} height={16} alt="cancel_icon" />
                        </button>
                    </div>
                ))}
                <button className="add_recycle_code_button" onClick={handleAddCode} tabIndex={0}>
                    <Image src="/form_icons/add_icon.svg" width={16} height={16} alt="plus_icon" />
                </button>
            </div>
        </div>
    );
}
