import React, { useState, useCallback } from 'react';
import { InputTextarea } from 'primereact/inputtextarea';

interface ExpandableTextareaProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: (value: string) => void;
  onSave?: (value: string) => void;
  onClose?: () => void;
  placeholder?: string;
  readOnly?: boolean;
  isDefaultLanguage?: boolean;
}

const ExpandableTextarea: React.FC<ExpandableTextareaProps> = ({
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

  const handleTextareaChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (!readOnly) {
        setLocalValue(e.target.value);
        setIsModified(true);
        onChange(e.target.value);
      }
    },
    [onChange, readOnly]
  );

  const handleTextareaBlur = () => {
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
            <button className="save-editor-btn" onClick={handleSave} type="button">
              <img
                src="/render-form/save_icon.svg"
                width={16}
                height={16}
                alt="Save"
              />
            </button>
            <button className="close-editor-btn" onClick={handleCancel} type="button">
              <img
                src="/render-form/close_icon.svg"
                width={16}
                height={16}
                alt="Cancel"
              />
            </button>
          </div>
        )}

        <InputTextarea
          value={localValue}
          onChange={handleTextareaChange}
          onBlur={handleTextareaBlur}
          readOnly={readOnly}
          placeholder={placeholder}
          className={`expandable-textarea ${isDefaultLanguage ? 'default' : ''} ${isModified ? 'modified' : ''}`}
          rows={8}
          autoResize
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

export default ExpandableTextarea;