import React, { useState, useEffect } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { ProgressBar } from "primereact/progressbar";
import "@/styles/pdt-form/xana-ai-processing-dialog.css";

interface XanaAIProcessingDialogProps {
  visible: boolean;
  onHide: () => void;
  onComplete: () => void;
}

const XanaAIProcessingDialog: React.FC<XanaAIProcessingDialogProps> = ({
  visible,
  onHide,
  onComplete,
}) => {
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(true);
  const [confirmedAutoCreate, setConfirmedAutoCreate] = useState(false);

  useEffect(() => {
    if (!visible) {
      setProgress(0);
      setIsProcessing(true);
      setConfirmedAutoCreate(false);
      return;
    }
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(id);
          setIsProcessing(false);
          return 100;
        }
        const next = Math.min(100, p + (Math.random() * 10 + 5));
        if (next >= 100) setIsProcessing(false);
        return next;
      });
    }, 500);
    return () => clearInterval(id);
  }, [visible]);

  const completed = !isProcessing && progress >= 100;
  const showPopulate = completed && confirmedAutoCreate;
  const primaryLabel = showPopulate
    ? "Populate PDT"
    : "Auto-Create with Xana AI";
  const primaryDisabled = !completed;
  const handlePrimaryClick = () => {
    if (!completed) return;
    if (showPopulate) {
      onComplete();
    } else {
      setConfirmedAutoCreate(true);
    }
  };

  return (
    <Dialog
      header="Auto-Create PDT with Xana AI"
      visible={visible}
      onHide={onHide}
      className={`xana-ai-processing-dialog ${completed ? "completed" : ""} ${showPopulate ? "ready-populate" : ""}`}
      style={{ width: "850px" }}
      closable
      draggable={false}
      resizable={false}
    >
      <div className="xana-ai-processing-content">
        {/* Icon */}
        <div className="xana-ai-processing-icon">
          <img
            src="/button_icons/xana-processing-icon.svg"
            alt="Xana AI processing"
            className="xana-ai-main-icon"
          />
        </div>

        {/* Title */}
        <div className="xana-ai-processing-text">
          {completed ? <h2>Processing completed!</h2> : <h2>Processing</h2>}
        </div>

        {/* Progress (hidden when completed) */}
        {!completed && (
          <div className="xana-ai-progress-section">
            <ProgressBar value={progress} className="xana-ai-progress-bar" showValue={false} />
            <div className="xana-ai-progress-percentage">{Math.round(progress)}%</div>
          </div>
        )}

        {/* Messages */}
        <div className="xana-ai-status-messages">
          {completed ? (
            showPopulate ? (
              <p>All set. Click <strong>Populate PDT</strong> to automatically fill your PDT.</p>
            ) : (
              <p>By confirming, your PDT will be automatically prepared for population.</p>
            )
          ) : (
            <>
              <p>Documents are being processed.</p>
              <p>Please hang on.</p>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="xana-ai-processing-footer">
          <Button
            className="xana-ai-discard-button"
            onClick={onHide}
          >
            <span className="xana-ai-discard-content">
              <img
                src="/button_icons/close_icon.svg"
                alt=""
                className="xana-ai-discard-icon"
              />
              <span>Discard</span>
            </span>
          </Button>

          <Button
            className={`xana-ai-autocreate-button ${showPopulate ? "is-populate" : ""}`}
            onClick={handlePrimaryClick}
            disabled={primaryDisabled}
          >
            <span className="xana-ai-autocreate-content">
              <img
                src="/button_icons/xana-ai-logo.svg"
                alt=""
                className="xana-ai-autocreate-icon"
              />
              <span>{primaryLabel}</span>
            </span>
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default XanaAIProcessingDialog;
