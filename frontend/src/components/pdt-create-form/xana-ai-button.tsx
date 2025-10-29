import React, { useState, useEffect } from 'react';
import { useTranslation } from 'next-i18next';
import XanaAIDialog from './xana-ai-dialog';
import XanaAIProcessingDialog from './xana-ai-processing-dialog';
import { postXanaData } from '@/utility/asset';

interface XanaAIButtonProps {
  onProcessDocuments?: (files: File[]) => void;
  disabled?: boolean;
  className?: string;
  schema: Record<string,any>,
  setFormData: (obj: Record<string,any>) => void,
  setXanaFormData: (obj: Record<string,any>) => void
}

export const XanaAIButton: React.FC<XanaAIButtonProps> = ({
  onProcessDocuments,
  disabled = false,
  className = '',
  schema,
  setFormData,
  setXanaFormData
}) => {
  const { t } = useTranslation(['xana-ai-translations']);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [processingDialogVisible, setProcessingDialogVisible] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [templateTitle, setTemplateTitle] = useState<string>("");
  const [templateKeys, setTemplateKeys] = useState<string>("");
  const [uploadResponse, setUploadResponse] = useState<Record<string,any>>({});

  useEffect(() => {
    if(schema.title) {
      setTemplateTitle(schema.title.split("template")[0]);
    }
    if(Object.keys(schema.properties).length) {
      const keyData = Object.entries(schema.properties as Record<string,any>).reduce((acc, [key, value]) => {
        if(['identification', 'model', 'parameter', 'safety'].includes(value.segment) && value.owner_ref !== "application") {
            acc[key] = {
            title: value?.title,
            type: value?.type,
            description: value?.description,
          }
          
          if(value?.unit) {
            acc[key].unit = value.unit
          }
          // if(value?.enum) {
          //   acc[key].enum = value.enum
          // }
        }
        return acc;
      }, {} as Record<string, any>);
      setTemplateKeys(JSON.stringify(keyData));
    }
  }, [schema]);

  const handleButtonClick = () => {
    if (!disabled) {
      setDialogVisible(true);
    }
  };

  const handleDialogHide = () => {
    setDialogVisible(false);
  };

  const handleProcessDocuments = async (files: File[]) => {
    try {
      setUploadResponse({});
      setSelectedFiles(files);
      setDialogVisible(false);
      setProcessingDialogVisible(true);
      const response = await postXanaData({
        files: files,
        keys: templateKeys,
        productType: templateTitle
      })
      if(response.data) {
        const validValues = Object.entries(response.data).reduce((acc, [key, value]) => {
          if(value) {
            acc[key] = value;
          }
          return acc;
        }, {} as Record<string, any>);
        setFormData((prev) => ({ ...prev, ...validValues }));
        setXanaFormData(validValues);
      }
      setUploadResponse(response);
    } catch(err: any) {
      setUploadResponse(err?.response.data);
    }
  };

  const handleProcessingHide = () => {
    console.log('Processing dialog discarded, going back to main dialog');
    setProcessingDialogVisible(false);
    setDialogVisible(false);
    setUploadResponse({});
  };

  const handleProcessingComplete = () => {
    console.log('Processing complete, calling onProcessDocuments');
    if (onProcessDocuments) {
      onProcessDocuments(selectedFiles);
    }
    setProcessingDialogVisible(false);
    setDialogVisible(false);
    setUploadResponse({});
  };

  return (
    <>
      <div className="xana-ai-button-container">
        <button
          type="button"
          className={`xana-ai-button ${className}`}
          onClick={handleButtonClick}
          disabled={disabled}
        >
          <img 
            src="/button_icons/xana-ai-logo.svg" 
            alt="Xana AI" 
            className="xana-ai-logo"
          />
          <span className="xana-ai-text">{t('xanaAI.button.autoCreateWithXanaAI')}</span>
        </button>
      </div>

      <XanaAIDialog
        visible={dialogVisible}
        onHide={handleDialogHide}
        onProcessDocuments={handleProcessDocuments}
      />

      <XanaAIProcessingDialog
        visible={processingDialogVisible}
        onHide={handleProcessingHide}
        onComplete={handleProcessingComplete}
        uploadResponse={uploadResponse}
      />
    </>
  );
};

export default XanaAIButton;
