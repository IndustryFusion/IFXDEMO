import Image from "next/image";
import "../../styles/form-fields/custom-dropdown.css";
import { Dropdown } from 'primereact/dropdown';
import React from 'react';

type DropdownElementProps = {
  options: { label: string; value: string }[];
  id: string;
  value: string | null;
  placeholder: string;
  onChange: (value: string) => void;
};

export default function DropdownElement({ options, id, value, placeholder, onChange }: DropdownElementProps) {
  const handleDropdownChange = (e: any) => {
    onChange(e.value);
  };

  return (
    <div className="custom_dropdown_wrapper">
      <Dropdown
        options={options} 
        inputId={id} 
        value={value} 
        onChange={handleDropdownChange} 
        placeholder={placeholder} 
        className="custom_dropdown" panelClassName="custom_dropdown_panel"
      />
      <Image src="/form_icons/dropdown_bi_arrow.svg" height={24} width={16} alt="dropdown_icon" />
    </div>
  );
}
