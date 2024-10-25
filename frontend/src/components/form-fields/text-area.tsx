import "../../styles/form-fields/text-area.css";

type TextAreaProps = {
    id: string;
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
};

export default function TextArea({ id, value, placeholder, onChange }: TextAreaProps) {
    return (
        <div className="custom_text_area_wrapper">
            <textarea 
                id={id} 
                placeholder={placeholder} 
                value={value} 
                onChange={(e) => onChange(e.target.value)}
            />
        </div>
    );
}
