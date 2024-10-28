import "../../styles/form-fields/multi-select.css";
import { MultiSelect } from "primereact/multiselect";

type MultiSelectElementProps = {
    value: string[];
    placeholder: string;
    options: { label: string; value: string }[];
    onChange: (value: string[]) => void;
};

export default function MultiSelectElement({
    value = [],
    options,
    placeholder,
    onChange,
}: MultiSelectElementProps) {

    const handleChipsChange = (e: any) => {
        onChange(e.value || []);
    };

    return (
        <div className="custom_multiselect_wrapper">
            <MultiSelect
                value={value}
                onChange={handleChipsChange}
                placeholder={placeholder}
                options={options}
                display="chip"
                className="custom_multiselect"
                panelClassName="custom_multiselect_panel"
            />
        </div>
    );
}
