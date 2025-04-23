import Image from "next/image";
import "../../styles/render-field/render-quantity-field.css";
import React, { useState } from "react";
import { InputNumber } from "primereact/inputnumber";
import { Dropdown } from "primereact/dropdown";
import { Schema } from "@/interfaces/assetTypes";
import { handleChange } from "@/utility/form-util";
import { useRouter } from "next/router";

type QuantityCodeListProps = {
    enumOptions: string[];
    quantity: string;
    fieldKey: string;
    setFormData: Function;
    formData: any;
    schema: Schema | null;
    value: [];
};

export default function RenderQuantityField({
    enumOptions,
    quantity,
    fieldKey,
    setFormData,
    formData,
    schema,
    value
}: QuantityCodeListProps) {
    const [codes, setCodes] = useState<Record<string, any>[]>(value);
    const key = fieldKey.startsWith('eclass:') || fieldKey.startsWith('eclass#')
                ? `eclass#${fieldKey.split(/eclass[:#]/)[1]}`
                : fieldKey;
    const property = schema?.properties[key];
    const router = useRouter();
    const currentPath = router.pathname;

    const handleAddCode = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        event.preventDefault();
        const newCodes = [...codes, { "": 0 }];
        setCodes(newCodes);
    };

    const handleRemoveCode = (index: number, event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        event.preventDefault();
        const newCodes = codes.filter((_, i) => i !== index);
        setCodes(newCodes);
        handleChange(key, newCodes, setFormData, formData, schema);
    };

    const handleCodeChange = (index: number, newCode: string) => {
        const newCodes = codes.map((item, i) => {
                if (i === index) {
                    const value = Object.values(item)[0];
                    return { [newCode]: value };
                }
                return item;
            }
        );
        setCodes(newCodes);
        handleChange(key, newCodes, setFormData, formData, schema);
    };

    const handleValueChange = (index: number, newValue: number) => {
        const newCodes = codes.map((item, i) => {
                if (i === index) {
                    const key = Object.keys(item)[0];
                    return { [key]: newValue };
                }
                return item;
            }
        );
        setCodes(newCodes);
        handleChange(key, newCodes, setFormData, formData, schema);
    };

    return (
        <div className="quantity-code-list">
            {codes.map((item, index) => (
                <div key={index} className="quantity-code-item">
                    <Dropdown
                        className="quantity_dropdown"
                        // appendTo="self"
                        options={enumOptions}
                        filter
                        placeholder="Code"
                        value={Object.keys(item)[0]}
                        onChange={(e: any) => handleCodeChange(index, e.value || "")} 
                        panelClassName="quantity_dropdown_panel"
                        disabled={property?.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))}
                    />
                    <InputNumber
                        value={Object.values(item)[0]}
                        placeholder="Value"
                        suffix={` ${quantity}`}
                        onChange={(e: any) =>
                            handleValueChange(index, e.value ? parseFloat(e.value.toString()) : 0)
                        }
                        className="quantity_weight_input"
                        readOnly={property?.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))}
                    />
                    <button
                    disabled={property?.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))}
                        className="remove_quantity_code_button"
                        onClick={(e) => handleRemoveCode(index, e)}
                    >
                        <img src="/render-form/close_icon.svg" width={16} height={16} alt="cancel_icon" />
                    </button>
                </div>
            ))}
            <button className="add_quantity_code_button"
             disabled={property?.model && (currentPath.includes("create-asset") || currentPath.includes("create-batch-assets") || currentPath.includes("asset/edit"))}
            onClick={handleAddCode} tabIndex={0}>
                <img src="/render-form/add_icon.svg" width={16} height={16} alt="plus_icon" />
            </button>
        </div>
    );
}
