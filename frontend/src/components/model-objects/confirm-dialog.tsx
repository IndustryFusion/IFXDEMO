import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';

interface ConfirmDialogProps {
  visible: boolean;
  message: string;
  onHide: () => void;
  onConfirm: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ visible, message, onHide, onConfirm }) => {
  return (
    <Dialog visible={visible} onHide={onHide} header="Confirmation">
      <p>{message}</p>
      <div className="p-dialog-footer">
        <Button label="No" icon="pi pi-times" onClick={onHide} className="p-button-text" />
        <Button label="Yes" icon="pi pi-check" onClick={onConfirm} />
      </div>
    </Dialog>
  );
};

export default ConfirmDialog;
