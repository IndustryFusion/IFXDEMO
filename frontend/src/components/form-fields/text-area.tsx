import "../../styles/form-fields/text-area.css";
import TranslationModal from "./translation-modal";

type TextAreaProps = {
    id: string;
    name: string;
    value: string;
    showTranslation?: boolean;
    placeholder: string;
    onChange: (value: string) => void;
};

export default function TextArea({ id, name, value, showTranslation, placeholder, onChange }: TextAreaProps) {

    const saveTranslations = () => {

    }
    return (
        <div className="translation_field_wrapper">
            <textarea className="custom_text_area"
                id={id}
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
            {showTranslation && (
                <TranslationModal onSave={saveTranslations} name={name} />
            )}
        </div>
    );
}
