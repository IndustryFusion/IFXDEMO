import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import "../../styles/asset-overview.css";
interface ConfirmDialogProps {
  visible: boolean;
  message: string;
  onHide: () => void;
  onConfirm: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ visible, message, onHide, onConfirm }) => {
  const footerContent = (
    <div>
      <Button
        className="cancel-btn"
        label="No"
        onClick={() => onHide()}
      />
      <Button
      className="action-btn-save"
      label="Yes" onClick={() => onConfirm()} autoFocus />
    </div>
  );
  return (
    <Dialog 
      visible={visible} 
      style={{ width: "30vw" }} 
      onHide={onHide} 
      header="Confirmation" 
      className="clone-dialog"
      footer={footerContent}
    >
      <div>
        <div className="flex  align-items-center gap-4 mb-14">
            <label className="clone-label" htmlFor="asset">
              {message}
            </label>
        </div>          
      </div>
    </Dialog>
  );
};

export default ConfirmDialog;
