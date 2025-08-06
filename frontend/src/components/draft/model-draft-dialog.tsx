import React from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import "@/styles/draft/draft-dialog.css"
import { useTranslation } from 'next-i18next';

interface DraftDialogProps {
  draftDialog: boolean;
  setDraftDialog: (show: boolean) => void;
  formValues: any;
  setDraftCreated: (created: boolean) => void;
  currentTemplateType: string | null;
  onSave: () => Promise<void>;
  onCancel: () => void;
  isTemplateMode?: boolean;
  isUpdate: boolean;


  productName?: string;     
  isResolving?: boolean;   
}

const ModelDraftDialog: React.FC<DraftDialogProps> = ({
  draftDialog,
  setDraftDialog,
  onSave,
  onCancel,
  isTemplateMode = false,
  isUpdate,
  productName,
  isResolving
}) => {
  const { t } = useTranslation(["overview", "asset"]);

  const header = () => (
    <h4 className="m-0">
      {!isUpdate ? t("asset:createNew") : t("asset:updateChange")}
    </h4>
  );

  const footerContent = (
    <div className="dialog-footer -mt-1">
      <Button
        label={t("asset:cancel")}
        className="global-button is-grey"
        onClick={onCancel}
        disabled={!!isResolving}
      />
      <Button
        label={!isUpdate ? t("asset:createDraft") : t("asset:updateDraft")}
        className="global-button"
        onClick={onSave}
        autoFocus
        disabled={!!isResolving}
        loading={!!isResolving}
      />
    </div>
  );

  const NameLine = () => {
    if (!productName) return null;
    return (
      <div className="mt-5" style={{ opacity: 0.85 }}>
        {isResolving
          ? t("asset:checkingExisting")
          : isUpdate
            ? t("asset:existingDraft",  { name: productName })
            : t("asset:noExistingDraft", { name: productName })}
      </div>
    );
  };


  return (
    <Dialog
      visible={draftDialog}
      style={{ width: "600px" }}
      className="dialog-global"
      header={header}
      modal
      dismissableMask
      footer={footerContent}
      onHide={() => setDraftDialog(false)}
      closeOnEscape={false}
      closable={false}
    >
      <div className="mb-3 draft-text">
        {!isUpdate ? t("asset:draftText") : t("asset:draftText2")}
      </div>

      <NameLine />
    </Dialog>
  );
};

export default ModelDraftDialog;
