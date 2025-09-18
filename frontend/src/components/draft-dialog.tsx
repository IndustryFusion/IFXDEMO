import React, { Dispatch, SetStateAction } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { useTranslation } from 'next-i18next';

interface DraftDialogProps {
  draftDialog: boolean;
  setDraftDialog: Dispatch<SetStateAction<boolean>>;
  formValues: Record<string, any>;
  setDraftCreated: Dispatch<SetStateAction<boolean>>;
  currentTemplateType: string | null;
  selectedDraftId?: string;
  onCancel?: () => void;
  onSave?: () => void;
  isUpdate: boolean;
  isResolving?: boolean;
  productName?: string;
}

const DraftDialog: React.FC<DraftDialogProps> = ({
  draftDialog,
  setDraftDialog,
  onCancel,
  onSave,
  isUpdate,
  isResolving,
  productName
}) => {
  const { t } = useTranslation('asset');

  const handleCancel = () => {
    setDraftDialog(false);
    onCancel?.();
  };

  const onhide = () => {
    setDraftDialog(false);
  };
  const headerText    = isUpdate ? t('updateDraft')    : t('saveDraft');
  const primaryLabel  = isUpdate ? t('updateDraft')    : t('saveAsDraft');
  const bodyText      = isResolving
    ? t('checkingExisting')
    : isUpdate
      ? t('draftText2')
      : t('draftText');

  const footerContent = (
    <div>
      <Button
        label={t('cancel')}
        className="cancel-btn"
        onClick={handleCancel}
        disabled={!!isResolving}
      />
      <Button
        label={primaryLabel}
        className="action-btn-save"
        onClick={() => onSave?.()}
        autoFocus
        disabled={!!isResolving}
      />
    </div>
  );

  return (
    <Dialog
      className="draft-dialog"
      style={{ width: '600px' }}
      visible={draftDialog}
      onHide={onhide}
      header={headerText}
      footer={footerContent}
      dismissableMask
      closeOnEscape
    >
      <div className="mb-3 draft-text">{bodyText}</div>

      {!isResolving && productName && (
        <div className="text-sm" style={{ opacity: 0.8 }}>
          {isUpdate
            ? t('existingDraft', { name: productName })
            : t('noExistingDraft', { name: productName })}
        </div>
      )}
    </Dialog>
  );
};

export default DraftDialog;
