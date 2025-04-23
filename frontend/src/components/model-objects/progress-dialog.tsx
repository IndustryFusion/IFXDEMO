import React from 'react';
import { Dialog } from 'primereact/dialog';
import { ProgressBar } from 'primereact/progressbar';
import { Button } from 'primereact/button';
import confetti from 'canvas-confetti';

interface ProgressDialogProps {
  visible: boolean;
  progress: number;
  assetsStatus: Array<{ name: string; status: string }>;
  onHide: () => void;
}

const ProgressDialog: React.FC<ProgressDialogProps> = ({ visible, progress, assetsStatus, onHide }) => {
  const handleConfetti = () => {
    if (progress === 100) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  React.useEffect(() => {
    handleConfetti();
  }, [progress]);

  return (
    <Dialog header="Updating Assets" visible={visible} onHide={onHide} style={{ width: '50vw' }}>
      <div className="p-fluid">
        <ProgressBar value={progress} className="mb-3" />
        {progress === 100 && (
          <div className="text-center mb-3">
            <i className="pi pi-check-circle" style={{ fontSize: '2rem', color: 'var(--green-500)' }}></i>
            <p>Update Complete!</p>
          </div>
        )}
        <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
          {assetsStatus.map((asset, index) => (
            <div key={index} className="flex justify-content-between align-items-center mb-2">
              <span>{asset.name}</span>
              {asset.status === 'success' ? (
                <i className="pi pi-check" style={{ color: 'var(--green-500)' }}></i>
              ) : asset.status === 'error' ? (
                <i className="pi pi-times" style={{ color: 'var(--red-500)' }}></i>
              ) : (
                <span>{asset.status}</span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-content-end mt-3">
        <Button label="Close" onClick={onHide} className="p-button-secondary" />
      </div>
    </Dialog>
  );
};

export default ProgressDialog;
