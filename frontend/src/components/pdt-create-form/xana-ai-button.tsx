import React, { useState } from 'react';
import { useTranslation } from 'next-i18next';
import XanaAIDialog from './xana-ai-dialog';
import XanaAIProcessingDialog from './xana-ai-processing-dialog';

interface XanaAIButtonProps {
  onProcessDocuments?: (files: File[]) => void;
  disabled?: boolean;
  className?: string;
}

export const XanaAIButton: React.FC<XanaAIButtonProps> = ({
  onProcessDocuments,
  disabled = false,
  className = ''
}) => {
  const { t } = useTranslation(['xana-ai-translations']);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [processingDialogVisible, setProcessingDialogVisible] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleButtonClick = () => {
    if (!disabled) {
      setDialogVisible(true);
    }
  };

  const handleDialogHide = () => {
    setDialogVisible(false);
  };

  const handleProcessDocuments = (files: File[]) => {
    console.log('Process Documents clicked, hiding main dialog and showing processing dialog');
    setSelectedFiles(files);
    setDialogVisible(false);
    setProcessingDialogVisible(true);
  };

  const handleProcessingHide = () => {
    console.log('Processing dialog discarded, going back to main dialog');
    setProcessingDialogVisible(false);
    setDialogVisible(true);
  };

  const handleProcessingComplete = () => {
    console.log('Processing complete, calling onProcessDocuments');
    if (onProcessDocuments) {
      onProcessDocuments(selectedFiles);
    }
    setProcessingDialogVisible(false);
    setDialogVisible(false);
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
      />
    </>
  );
};

export default XanaAIButton;
