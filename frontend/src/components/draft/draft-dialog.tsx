
import React from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';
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
}

const DraftDialog: React.FC<DraftDialogProps> = ({
  draftDialog,
  setDraftDialog,
  formValues,
  setDraftCreated,
  currentTemplateType,
  onSave,
  onCancel,
  isTemplateMode = false,
  isUpdate
}) => {
  const { t } = useTranslation(["overview", "asset"]);
  const header = () => (
    <h4 className="m-0"> {!isUpdate  ? t("asset:createNew") : t("asset:updateChange")} </h4>
  );
  console.log("draftDialog",draftDialog)
  const footerContent = (
    <div className="dialog-footer">
      <Button
        label={t("asset:cancel")}
        className="global-button is-grey"
        onClick={onCancel}
      />
      <Button
        label={!isUpdate  ? t("asset:createDraft") : t("asset:updateDraft")}
        className="global-button"
        onClick={onSave}
        autoFocus
      />
    </div>
  );

  return (
    <Dialog
      visible={draftDialog}
      className="dialog-global"  
      style={{ width: "600px" }}
      header={header}
      modal
      dismissableMask
      footer={footerContent}
      onHide={() => setDraftDialog(false)}
      closeOnEscape={false}
      closable={false}
    >
      <div className="mb-4 mt-5 draft-text">
        {!isUpdate  ? 
          t("asset:draftText") :
          t("asset:draftText2")
        }
      </div>
    </Dialog>
  );
};

export default DraftDialog;