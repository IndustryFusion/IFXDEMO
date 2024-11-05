import { handleDraftSave } from '@/utility/form-util';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Toast } from 'primereact/toast';
import React,{Dispatch,SetStateAction, useRef } from 'react';

interface draftDialogProps {
    draftDialog: boolean;
    setDraftDialog: Dispatch<SetStateAction<boolean>>;
    formValues:any;
    setDraftCreated:Dispatch<SetStateAction<boolean>>;
    currentTemplateType:string | null;
  }

const DraftDialog:React.FC<draftDialogProps>  = ({draftDialog, setDraftDialog, 
    formValues,setDraftCreated, currentTemplateType })=> {
    const API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL || '';
    const toast = useRef<Toast>(null);
    const header = () => <h4 className="m-0">Confirm Draft</h4>;
  
    const footerContent =(
      <div>
        <Button
          className="cancel-btn"
          label="Cancel"
          onClick={() => setDraftDialog(false)}
        />
        <Button
        className="action-btn-save"
        label="Save" onClick={() => handleDraftSave(API_URL,toast,setDraftDialog ,formValues,setDraftCreated,currentTemplateType)} autoFocus />
      </div>
    );

    return (
        <>
         <Toast ref={toast} />
          <Dialog
            style={{ width: "600px" }}
            visible={draftDialog}
            onHide={() => setDraftDialog(false)}
            header={header}
            footer={footerContent}   
          >
            <div className="mb-4 mt-5 draft-text">
            Do you want to save it in the drafts.
            </div>
          </Dialog>
        </>
      );
}

export default DraftDialog;