import { useState } from "react";
import Image from "next/image";
import "../../styles/form-fields/translation-modal.css";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import ButtonPrimary from "./ button-primary";

type Translation = {
    language: string;
    text: string;
    default: boolean
};

type TranslationModalProps = {
    name: string;
    onSave: (result: Record<string, { value: string; default: boolean }>) => void;
};

export default function TranslationModal({name, onSave }: TranslationModalProps) {
    const [translations, setTranslations] = useState<Translation[]>([{ language: "", text: "", default: false }]);
    const [visible, setVisible] = useState(false);

    const languageOptions = ["English", "Deutsch", "French"]

    const handleAddTranslation = () => {
        setTranslations([...translations, { language: "", text: "", default: false }]);
    };

    const handleTranslationChange = (index: number, key: keyof Translation, value: string) => {
        const newTranslations = translations.map((translation, i) =>
            i === index ? { ...translation, [key]: value } : translation
        );
        setTranslations(newTranslations);
    };

    const handleRemoveTranslation = (index: number) => {
        if (translations.length > 1) {
            setTranslations(translations.filter((_, i) => i !== index));
        }
    };

    const handleOpen = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        event.preventDefault();
        setVisible(true);
    };

    const handleSave = () => {
        console.log("translations ",translations);
        const result: Record<string, { value: string; default: boolean }> = {};
        translations.forEach(value => {
            result[value.language] = {
                value: value.text,
                default: value.default
            }
        })
        onSave(result);
    };

    const handleDefault = (translation: Translation) => {
        translations.map(value => {
            if(value.language === translation.language) {
                value.default = true;
            } else {
                value.default = false;
            }
        })
    }

    const footerContent = (
        <div className="language_dialog_footer">
            <ButtonPrimary onClick={()=> setVisible(false)} value="Close" textColor="#2b2b2b" backgroundColor="#e6e6e6" iconUrl="button_icons/close_icon.svg"/>
            <ButtonPrimary onClick={handleSave} value="Save" iconUrl="button_icons/save_icon.svg"/>
        </div>
    );

    return (
        <div className="translation_wrapper">
            <button className="translation_button" onClick={handleOpen}>
                <Image src="/form_icons/globe_icon.svg" width={18} height={18} alt="translation" />
                <div className="translation_count">
                    {translations.length}
                </div>
            </button>
            <Dialog header={`Translations for ${name}`} visible={visible} style={{ width: '60vw' }} draggable={false} onHide={() => { if (!visible) return; setVisible(false); }} footer={footerContent}>
                <div className="translation_modal">
                    {translations.map((translation, index) => (
                        <div key={index} className="translation_row">
                            <Dropdown options={languageOptions} value={translation.language}
                                onChange={(e) => handleTranslationChange(index, "language", e.target.value)} placeholder="Language" className="translation_dropdown" panelClassName="translation_dropdown_panel"/>
                            <label htmlFor={`check-${index}`} className="translation_default_button"><input type="radio" hidden name="default" id={`check-${index}`} onClick={() => handleDefault(translation)}/>Default</label>
                            <input className="translation_text_area"
                                value={translation.text}
                                onChange={(e) => handleTranslationChange(index, "text", e.target.value)}
                                placeholder="Translated text"
                            />
                            <button onClick={() => handleRemoveTranslation(index)} className="translation_remove_button" disabled={translations.length === 1}>
                            <Image src="/form_icons/close_icon.svg" width={16} height={16} alt="Remove" />
                            </button>
                        </div>
                    ))}
                    <button onClick={handleAddTranslation} className="add_translation_button"><Image src="/form_icons/plus_icon.svg" width={12} height={12} alt="Remove" /><div>Add Translation</div></button>
                </div>
            </Dialog>
        </div>
    );
}
