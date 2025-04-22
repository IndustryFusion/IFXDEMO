import React, { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import "@/styles/render-field/translation-modal.css";
import "@/styles/render-field/render-field.css";
import { useRouter } from "next/router";
import LanguageDropdown from "./language-dropdown";
import ExpandableEditor from "./expandable-editor";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import ExpandableTextarea from "./expandable-textarea";
import { Button } from "primereact/button";
import Image from "next/image";
type Translation = {
  language: string;
  text: string;
  default: boolean;
  isModified?: boolean;
};

type TranslationModalProps = {
  name: string;
  onSave: (translations: Record<string, any>) => void;
  value?: Record<string, any>;
  fieldKey: string;
  visible: boolean;
  onHide: () => void;
  title: string;
  translationCount: number;
  readOnly: boolean;
  isEditor?: boolean;
  isTextArea?: boolean;
};

export default function TranslationDialog({
  name,
  onSave,
  value,
  fieldKey,
  title,
  translationCount,
  readOnly,
  isEditor,
  isTextArea,
  visible: parentVisible,
  onHide,
}: TranslationModalProps) {
  const [translations, setTranslations] = useState<Translation[]>([
    { language: "Afar", text: "", default: true },
  ]);
  const [textareaIndex, setTextareaIndex] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const router = useRouter();
  const currentPath = router.pathname;

  const [editorIndex, setEditorIndex] = useState<number | null>(null);
  const handleTextareaSave = (index: number, newVal: string) => {
  const newTranslations = translations.map((t, i) =>
    i === index ? { ...t, text: newVal, isModified: false } : t
  );
  setTranslations(newTranslations);
  setTextareaIndex(null);
};
  useEffect(() => {
    setVisible(parentVisible);
  }, [parentVisible]);

  useEffect(() => {
    if (visible && value) {
      const initialTranslations: Translation[] = Object.entries(value).map(
        ([language, data]: [string, any]) => ({
          language,
          text: data.value || "",
          default: Boolean(data.default),
          isModified: false,
        })
      );
      setTranslations(initialTranslations);
    }
  }, [visible, value]);

  const handleAddTranslation = () => {
    setTranslations((prev) => [
      ...prev,
      { language: "Afar", text: "", default: false },
    ]);
  };

  const handleTranslationChange = (
    index: number,
    key: keyof Translation,
    newVal: string
  ) => {
    const newTranslations = translations.map((translation, i) => {
      if (i === index) {
        return {
          ...translation,
          [key]: newVal,
          isModified: true,
        };
      }
      return translation;
    });
    setTranslations(newTranslations);
  };

  const handleEditorSave = (index: number, newVal: string) => {
    const newTranslations = translations.map((t, i) =>
      i === index ? { ...t, text: newVal, isModified: false } : t
    );
    setTranslations(newTranslations);
    setEditorIndex(null); 
  };

  const handleDefaultChange = (index: number) => {
    const newTranslations = translations.map((trans, i) => ({
      ...trans,
      default: i === index,
    }));
    setTranslations(newTranslations);
  };

  const handleRemoveTranslation = (index: number) => {
    if (translations.length > 1) {
      const updated = translations.filter((_, i) => i !== index);
      if (translations[index].default && updated.length > 0) {
        updated[0].default = true;
      }
      setTranslations(updated);
    }
  };

  const handleOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setVisible(true);
    if (!value && translations.length === 1 && !translations[0].language) {
      setTranslations([{ language: "English", text: "", default: true }]);
    }
  };

  const handleSave = () => {
    const translationObject: Record<string, any> = {};
    translations.forEach((trans) => {
      if (trans.language) {
        translationObject[trans.language] = {
          value: trans.text || "",
          default: trans.default,
        };
      }
    });
    onSave(translationObject);
    setVisible(false);
  };

  const handleClose = () => {
    setVisible(false);
    onHide();
    if (!value) {
      setTranslations([{ language: "", text: "", default: false }]);
    }
  };

  function stripHtmlTags(html: string) {
    if (!html) return "";
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  }

  const isFieldReadOnly =
    (fieldKey === "product_name" || readOnly) &&
    (currentPath.includes("create-asset") ||
      currentPath.includes("create-batch-assets") ||
      currentPath.includes("asset/edit"));

  const footerContent = (
    <div className="language_dialog_footer">
      <div className="translation_info_line">
        <img
          src="/render-form/info_icon.svg"
          width="16"
          height="16"
          alt="info"
          className="mandatory-icon"
          data-pr-tooltip="This is a mandatory field"
          data-pr-position="right"
        />
        <span>
          If no specific translation is provided, default is shown in all languages.
        </span>
      </div>
      <div className="footer_buttons">
        <Button onClick={handleClose} className="global-button is-grey">
          <div>Discard</div>
          <Image width={16} height={16} alt="discard" src="/button_icons/close_icon.svg"></Image>
        </Button>
        <Button onClick={handleSave} className="global-button">
          <div>Save</div>
          <Image width={16} height={16} alt="save" src="/button_icons/floppy-disk.svg"></Image>
        </Button>
      </div>
    </div>
  );

  return (
    <div className="translation_wrapper">
      <button className="translation_button" onClick={handleOpen}>
        <img
          src="/render-form/globe_icon.svg"
          width={18}
          height={18}
          alt="translation"
        />
        {translationCount > 0 && (
          <div className="translation_count">{translationCount}</div>
        )}
      </button>

      <Dialog
        header={`Translation for ${title}`}
        visible={visible}
        style={{ width: "60vw" }}
        draggable={false}
        onHide={handleClose}
        footer={!currentPath.includes("view") ? footerContent : null}
      >
        <div className="translation_modal">
          {translations.map((translation, index) => (
            <React.Fragment key={index}>
              <div className="translation_row">
                <div style={{ backgroundColor: "#fff" }}>
                  <LanguageDropdown
                    value={translation.language}
                    onSelect={(lang) =>
                      handleTranslationChange(index, "language", lang)
                    }
                    disabled={isFieldReadOnly}
                  />
                </div>

                <div className="relative default-label-text">
                  <label
                    htmlFor={`check-${index}`}
                    className={`translation_default_button ${
                      translation.default ? "is-default" : "set-default"
                    }`}
                  >
                    <input
                      type="radio"
                      name="default"
                      id={`check-${index}`}
                      checked={translation.default}
                      onChange={() => handleDefaultChange(index)}
                    />
                    {translation.default ? (
                      <>
                        Default
                        <img
                          src="/button_icons/language-skill.svg"
                          width={16}
                          height={16}
                          alt="Default Language"
                          className="default-language-icon"
                        />
                      </>
                    ) : (
                      "Set Default"
                    )}
                  </label>
                </div>

                <div className="translation-editor-container">
                  {isEditor && (
                    <div className="input-container">
                      <InputText
                        value={stripHtmlTags(translation.text)}
                        onClick={() => setEditorIndex(index)}
                        readOnly
                        placeholder="Translated text"
                        className={`translation_text_area ${
                          translation.isModified ? "modified" : ""
                        } ${translation.default ? "default" : ""}`}
                      />
                    </div>
                  )}

                  {isTextArea && !isEditor && (
                    <>
                      <div className="input-container">
                        <InputText
                          value={translation.text}
                          onClick={() => setTextareaIndex(index)}
                          readOnly
                          placeholder="Translated text"
                          className={`translation_text_area ${
                            translation.isModified ? "modified" : ""
                          } ${translation.default ? "default" : ""}`}
                        />
                      </div>
                    </>
                  )}
                  
                  {!isEditor && !isTextArea && (
                    <div className="input-container">
                      <InputText
                        value={translation.text}
                        onChange={(e) =>
                          handleTranslationChange(index, "text", e.target.value)
                        }
                        onBlur={(e) =>
                          handleTranslationChange(
                            index,
                            "text",
                            e.target.value.trim()
                          )
                        }
                        placeholder="Translated text"
                        disabled={isFieldReadOnly}
                        className="translation_text_area"
                      />
                    </div>
                  )}
                </div>
                <div>
                  {!isFieldReadOnly && (
                    <button
                      onClick={() => handleRemoveTranslation(index)}
                      className="translation_remove_button"
                      disabled={translations.length === 1}
                    >
                      <img
                        src="/render-form/close_icon.svg"
                        width={16}
                        height={16}
                        alt="Remove"
                      />
                    </button>
                  )}
                </div>
              </div>
              {editorIndex === index && (
                <div className="editor-below-row">
                  <ExpandableEditor
                    value={translation.text}
                    onChange={(val) => handleTranslationChange(index, "text", val)}
                    onBlur={(val) =>
                      handleTranslationChange(index, "text", val.trim())
                    }
                    onSave={(val) => handleEditorSave(index, val)}
                    onClose={() => setEditorIndex(null)}
                    placeholder="Translated text"
                    readOnly={isFieldReadOnly}
                    isDefaultLanguage={translation.default}
                  />
                </div>
              )}
              {textareaIndex === index && (
                <div className="editor-below-row">
                  <ExpandableTextarea
                    value={translation.text}
                    onChange={(val) => handleTranslationChange(index, "text", val)}
                    onBlur={(val) =>
                      handleTranslationChange(index, "text", val.trim())
                    }
                    onSave={(val) => handleTextareaSave(index, val)}
                    onClose={() => setTextareaIndex(null)}
                    placeholder="Translated text"
                    readOnly={isFieldReadOnly}
                    isDefaultLanguage={translation.default}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
          
          {!isFieldReadOnly && (
            <button onClick={handleAddTranslation} className="add_translation_button">
              <img
                src="/button_icons/add-01-fusion-blue.svg"
                width={12}
                height={12}
                alt="Add"
              />
              <div>Add Translation</div>
            </button>
          )}
        </div>
      </Dialog>
    </div>
  );
}