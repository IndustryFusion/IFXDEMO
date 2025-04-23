import React, { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
const QuillEditor = dynamic(() => import('./quil-editor'), { ssr: false });
import "@/styles/render-field/translation-modal.css";

interface ExpandableEditorProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: (value: string) => void;
  onSave?: (value: string) => void;
  onClose?: () => void;          
  placeholder?: string;
  readOnly?: boolean;
  isDefaultLanguage?: boolean;
}

const ExpandableEditor: React.FC<ExpandableEditorProps> = ({
  value,
  onChange,
  onBlur,
  onSave,
  onClose,
  placeholder = "Enter text",
  readOnly = false,
  isDefaultLanguage = false
}) => {
  const [localValue, setLocalValue] = useState(value);
  const [isModified, setIsModified] = useState(false);
  const handleEditorChange = useCallback(
    (newValue: string) => {
      if (!readOnly) {
        setLocalValue(newValue);
        setIsModified(true);
        onChange(newValue);
      }
    },
    [onChange, readOnly]
  );

  const handleEditorBlur = () => {
    if (!readOnly && onBlur) {
      onBlur(localValue);
    }
  };

  const handleSave = () => {
    if (!readOnly) {
      const finalValue = localValue;
      setIsModified(false);
      if (onSave) {
        onSave(finalValue);
      }
      if (onClose) onClose();
    }
  };

  const handleCancel = () => {
    setLocalValue(value);
    setIsModified(false);
    if (onClose) onClose();
  };

  return (
    <div className="expandable-editor-wrapper">
      <div className="editor-container">
        {!readOnly && (
          <div className="editor-actions">
            <button className="close-editor-btn" onClick={handleCancel} type="button">
              <img
                src="/render-form/close_icon.svg"
                width={16}
                height={16}
                alt="Cancel"
              />
            </button>
            <button className="save-editor-btn" onClick={handleSave} type="button">
              <img
                src="/render-form/save_icon.svg"
                width={16}
                height={16}
                alt="Save"
              />
            </button>
          </div>
        )}

        <QuillEditor
          value={localValue}
          onChange={handleEditorChange}
          onBlur={handleEditorBlur}
          readOnly={readOnly}
          placeholder={placeholder}
        />

        {readOnly && (
          <div className="editor-actions">
            <button className="close-editor-btn" onClick={handleCancel} type="button">
              <img
                src="/render-form/close_icon.svg"
                width={16}
                height={16}
                alt="Close"
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpandableEditor;