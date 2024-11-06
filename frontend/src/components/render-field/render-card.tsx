import React, { useState } from 'react';
import RenderField from './render-asset-fields';
import "@/styles/render-field/render-card.css";

interface RenderCardProps {
  title: string;
  keys: string[];
  schema: any;
  formData: Record<string, any>;
  setFormData: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  focusedFields: Record<string, boolean>;
  setFocusedFields: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  fileUploadKey: number;
  setFileLoading: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  fileLoading: Record<string, boolean>;
  API_URL: string;
  toast: React.RefObject<any>;
  assetCategory: string;
}

const RenderCard: React.FC<RenderCardProps> = ({
  title,
  keys,
  schema,
  formData,
  setFormData,
  focusedFields,
  setFocusedFields,
  fileUploadKey,
  setFileLoading,
  fileLoading,
  API_URL,
  toast,
  assetCategory,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="custom-card-wrapper">
      <div className="custom-card-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="custom-header-content">
          <h3 className="custom-card-title">{title}</h3>
          <button 
            className="custom-expand-button"
            type="button"
            aria-expanded={isExpanded}
          >
            <img
              src="/render-form/form_panel_icon.svg"
              alt={isExpanded ? "Collapse" : "Expand"}
              className={`custom-expand-icon ${isExpanded ? '' : 'rotate-180'}`}
            />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="custom-card-content">
          <div className="custom-fields-wrapper">
            {keys.length > 0 ? (
              keys.map((key) => (
                <RenderField
                  key={key}
                  fieldKey={key}
                  property={schema?.properties[key]}
                  formData={formData}
                  setFormData={setFormData}
                  focusedFields={focusedFields}
                  setFocusedFields={setFocusedFields}
                  fileUploadKey={fileUploadKey}
                  setFileLoading={setFileLoading}
                  fileLoading={fileLoading}
                  API_URL={API_URL}
                  toast={toast}
                  schema={schema}
                  assetCategory={assetCategory}
                />
              ))
            ) : (
              <div className="custom-no-data">No fields available</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RenderCard;
