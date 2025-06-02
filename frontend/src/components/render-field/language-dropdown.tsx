import iso6391 from "iso-639-1";
import { Dropdown } from "primereact/dropdown";
import "@/styles/render-field/translation-modal.css"
interface LanguageDropdownProps {
    value?: string;
    onSelect?: (language: string) => void;
    disabled?: boolean;
}

const LanguageDropdown = ({ value, onSelect, disabled }: LanguageDropdownProps) => {
  // Get all language options dynamically
  const languageOptions = iso6391.getAllNames().map((language) => ({
    label: language, 
    value: language,
  }));

  // Ensure "Deutsch" (German) is included
  if (!languageOptions.some((lang) => lang.value === "de")) {
    languageOptions.push({ label: "Deutsch", value: "de" });
  }

  return (
    <div className="language-dropdown">
      <Dropdown
        options={languageOptions}
        value={value}
        onChange={(e) => onSelect?.(e?.value)}
        optionLabel="label"
        optionValue="value"
        placeholder="Select Language"
        disabled={disabled}
        className="translation_dropdown"
        panelClassName="global_dropdown_panel"
        filter
      />
       <img 
        src="/render-form/form_panel_icon.svg"
        alt="Form Panel"
        className="dropdown-icon-language"
      />
    </div>
  );
};

export default LanguageDropdown;
