import React, { Dispatch, SetStateAction, useRef } from 'react';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';
import { updateDraftById } from '@/utility/form-util';

interface DraftDialogProps {
  draftDialog: boolean;
  setDraftDialog: Dispatch<SetStateAction<boolean>>;
  formValues: Record<string, any>;
  setDraftCreated: Dispatch<SetStateAction<boolean>>;
  currentTemplateType: string | null;
  selectedDraftId?: string;
  onCancel?: () => void;
  onSave?: () => void;
}

const DraftDialog: React.FC<DraftDialogProps> = ({
  draftDialog,
  setDraftDialog,
  formValues,
  setDraftCreated,
  selectedDraftId,
  onCancel,
  onSave
}) => {
  const toast = useRef<Toast>(null);

  const handleUpdate = async () => {
    if (!selectedDraftId) return;

    try {
      const updatedData = {
        properties: formValues,
        created_at: new Date().toISOString(),
      };

      await updateDraftById(selectedDraftId, updatedData, toast);
      
      if (toast.current) {
        toast.current.show({
          severity: 'success',
          summary: 'Success',
          detail: 'Draft updated successfully'
        });
      }
      
      setDraftCreated(true);
      setDraftDialog(false);
      onSave?.();
    } catch (error) {
      console.error('Error updating draft:', error);
      if (toast.current) {
        toast.current.show({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to update draft'
        });
      }
    }
  };

  const handleCancel = () => {
    setDraftDialog(false);
    onCancel?.();
  };

  const footerContent = (
    <div>
      <Button
        label="Cancel"
        className="cancel-btn"
        onClick={handleCancel}
      />
      <Button
        label="Update the Draft"
        className="action-btn-save"
        onClick={handleUpdate}
        autoFocus
      />
    </div>
  );

  return (
    <>
      <Toast ref={toast} />
      <Dialog
        className="draft-dialog"
        style={{ width: "600px" }}
        visible={draftDialog}
        onHide={handleCancel}
        header="Update Draft"
        footer={footerContent}
        dismissableMask
        closeOnEscape
      >
        <div className="mb-4 mt-5 draft-text">
          Do you want to update this draft with your changes?
        </div>
      </Dialog>
    </>
  );
};

export default DraftDialog;