import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dispatch, SetStateAction } from "react";
import "../../styles/asset-overview.css";
 
interface DeleteDialogProps {
    deleteDialog: boolean;
    setDeleteDialog: Dispatch<SetStateAction<boolean>>;
    selectedValue: string;
    handleDelete: any;
    deleteItemName?: string;
}
 
const DeleteDialog: React.FC<DeleteDialogProps> = ({ deleteDialog, setDeleteDialog,  selectedValue, handleDelete, deleteItemName}) => {

    const handleSaveClick = async () => {
        if(selectedValue.length > 0) {
            await handleDelete(selectedValue);
        } else {
            await handleDelete();
        }
        setTimeout(() => {
            setDeleteDialog(false);
        },2000);
    }

    const footerContent = (
        <div>
          <Button
            className="cancel-btn"
            label="Cancel"
            onClick={() => setDeleteDialog(false)}
          />
          <Button
          className="action-btn-save"
          label="Ok" onClick={() => handleSaveClick()} autoFocus />
        </div>
    );

    return (
        <>
            <Dialog
                className="clone-dialog"
                style={{ width: "30vw" }}
                footer={footerContent}
                visible={deleteDialog}
                onHide={() => setDeleteDialog(false)}
                header="Confirm Delete"
            >
                <div>
                    <div className="flex  align-items-center gap-4 mb-14">
                        <label className="clone-label" htmlFor="asset">
                            Are you sure you want to delete <strong>{deleteItemName}</strong>
                        </label>
                    </div>          
                </div>
            </Dialog>
        </>
    )
}
 
export default DeleteDialog;
