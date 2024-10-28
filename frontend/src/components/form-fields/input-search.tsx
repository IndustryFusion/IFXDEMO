import { Dropdown } from 'primereact/dropdown';
import { useState } from 'react';
import "../../styles/form-fields/input-search.css";
import Image from 'next/image';


type Option = {
    name: string;
};

type InputSearchProps = {
    id: string;
    value: string;
    placeholder: string;
    options: Option[];
    onChange: (value: string) => void;
};

export default function InputSearch({ id, value, placeholder, options, onChange }: InputSearchProps) {
    const [selectedCountry, setSelectedCountry] = useState<Option | null>(null);

    const handleCountryChange = (e: { value: Option | null }) => {
        setSelectedCountry(e.value);
    };

    return (
        <div className="custom_input_wrapper fit_content">
            <Dropdown
                id={id}
                value={selectedCountry}
                options={options}
                onChange={handleCountryChange}
                optionLabel="name" 
                placeholder={placeholder}
                filter
                showClear
                filterBy="name" 
                className="search_dropdown" panelClassName="custom_search_panel"
            />
            <div className="custom_search_button">
            <Image src="/form_icons/search_icon.svg" width={16} height={16} alt="Reset" />
          </div>
        </div>
    );
}