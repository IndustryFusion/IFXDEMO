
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
}

const DraftDialog: React.FC<DraftDialogProps> = ({
  draftDialog,
  setDraftDialog,
  formValues,
  setDraftCreated,
  currentTemplateType,
  onSave,
  onCancel,
  isTemplateMode = false
}) => {
  const { t } = useTranslation(["overview", "asset"]);
  const header = () => (
    <h4 className="m-0"> {isTemplateMode ? t("asset:createNew") : t("asset:updateChange")} </h4>
  );

  const footerContent = (
    <div>
      <Button
        label={t("asset:cancel")}
        className="cancel-btn draft-cancel"
        onClick={onCancel}
      />
      <Button
        label={isTemplateMode ? t("asset:createDraft") : t("asset:updateDraft")}
        className="action-btn-save draft-save"
        onClick={onSave}
        autoFocus
      />
    </div>
  );

  return (
    <Dialog
      visible={draftDialog}
      style={{ width: "600px" }}
      header={header}
      footer={footerContent}
      onHide={() => setDraftDialog(false)}
      closeOnEscape={false}
      closable={false}
    >
      <div className="mb-4 mt-5 draft-text">
        {isTemplateMode ? 
          t("asset:draftText") :
          t("asset:draftText2")
        }
      </div>
    </Dialog>
  );
};

export default DraftDialog;