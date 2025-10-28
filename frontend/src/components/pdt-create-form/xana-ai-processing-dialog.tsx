import React, { useEffect, useState } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { ProgressBar } from "primereact/progressbar";
import { useTranslation } from 'next-i18next';
import "@/styles/pdt-form/xana-ai-processing-dialog.css";

interface XanaAIProcessingDialogProps {
  visible: boolean;
  onHide: () => void;
  onComplete: () => void;
  uploadResponse: Record<string, any>
}

type ProcessingState = "queued" | "validating" | "uploading" | "extracting" | "analyzing" | "completed" | "failed";

const XanaAIProcessingDialog: React.FC<XanaAIProcessingDialogProps> = ({
  visible,
  onHide,
  onComplete,
  uploadResponse
}) => {
  const { t } = useTranslation(['xana-ai-translations']);
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(true);
  const [currentState, setCurrentState] = useState<ProcessingState>("queued");
  const [hasFailed, setHasFailed] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [completed, setCompleted] = useState<boolean>(false);

  useEffect(() => {
    if (!visible) {
      setProgress(0);
      setIsProcessing(true);
      setCurrentState("queued");
      setHasFailed(false);
      setErrorMessage("");
      setCompleted(false);
      return;
    }

    const states: ProcessingState[] = ["queued", "validating", "uploading", "extracting", "analyzing", "completed"];
    let stateIndex = 0;
    let currentProgress = 0;

    const id = setInterval(() => {
      // Simulate random failure during validation (10% chance)
      // if (stateIndex === 1 && Math.random() < 0.1) {
      //   setCurrentState("failed");
      //   setHasFailed(true);
      //   setErrorMessage(t('xanaAI.processingDialog.statusMessages.validationError'));
      //   setIsProcessing(false);
      //   clearInterval(id);
      //   return;
      // }


      // if (stateIndex === 2 && Math.random() < 0.05) {
      //   setCurrentState("failed");
      //   setHasFailed(true);
      //   setErrorMessage(t('xanaAI.processingDialog.statusMessages.uploadError'));
      //   setIsProcessing(false);
      //   clearInterval(id);
      //   return;
      // }

      // if (stateIndex === 3 && Math.random() < 0.08) {
      //   setCurrentState("failed");
      //   setHasFailed(true);
      //   setErrorMessage(t('xanaAI.processingDialog.statusMessages.extractionError'));
      //   setIsProcessing(false);
      //   clearInterval(id);
      //   return;
      // }

      // if (stateIndex === 4 && Math.random() < 0.03) {
      //   setCurrentState("failed");
      //   setHasFailed(true);
      //   setErrorMessage(t('xanaAI.processingDialog.statusMessages.analysisError'));
      //   setIsProcessing(false);
      //   clearInterval(id);
      //   return;
      // }

      if(Object.keys(uploadResponse).length) {
        console.log("isnide if ", uploadResponse)
        if(uploadResponse.status === "201" || uploadResponse.status === 201) {
          setCompleted(true);
          setIsProcessing(false);
          clearInterval(id);
          setProgress(100);
          setCurrentState("completed");
          return;
        } else {
          setCurrentState("failed");
          setHasFailed(true);
          setErrorMessage(uploadResponse.message || t('xanaAI.processingDialog.statusMessages.uploadError'));
          setIsProcessing(false);
          clearInterval(id);
          return;
        }
      }
      
      if (stateIndex === 0) {
        currentProgress = 10;
      } else if (stateIndex === 1) {
        currentProgress = 25;
      } else if (stateIndex === 2) {
        currentProgress = 50;
      } else if (stateIndex === 3) {
        currentProgress = 75;
      } else if (stateIndex === 4) {
        currentProgress = 90;
      } else if (stateIndex === 5) {
        currentProgress = 100;
        setIsProcessing(false);
        clearInterval(id);
      }
      
      setProgress(currentProgress);
      stateIndex++;
    }, 2000);

    return () => clearInterval(id);
  }, [visible, t, uploadResponse]);

  return (
    <Dialog
      header={t('xanaAI.processingDialog.header')}
      visible={visible}
      onHide={onHide}
      className={`xana-ai-processing-dialog ${completed ? "completed" : ""} ${hasFailed ? "failed" : ""}`}
      style={{ width: "850px" }}
      closable
      draggable={false}
      resizable={false}
    >
      <div className="xana-ai-processing-dialog-content">
        {/* BODY (keeps its own side padding) */}
        <div className="xana-ai-processing-content">
          <div className="xana-ai-processing-icon">
            <img
              src="/button_icons/xana-processing-icon.svg"
              alt={t('xanaAI.accessibility.xanaAIProcessing')}
              className="xana-ai-main-icon"
            />
          </div>

          <div className="xana-ai-processing-text">
            {completed ? (
              <h2>{t('xanaAI.processingDialog.title')} completed!</h2>
            ) : hasFailed ? (
              <h2 className="xana-ai-failed-title">{t('xanaAI.processingDialog.title')} failed</h2>
            ) : (
              <h2>{t('xanaAI.processingDialog.title')}</h2>
            )}
          </div>

          {!completed && !hasFailed && (
            <div className="xana-ai-progress-section">
              <ProgressBar value={progress} className="xana-ai-progress-bar" showValue={false} />
              <div className="xana-ai-progress-percentage">{Math.round(progress)}%</div>
            </div>
          )}

          <div className="xana-ai-status-messages">
            {completed ? (
              <p>{t('xanaAI.processingDialog.statusMessages.completed')}</p>
            ) : hasFailed ? (
              <>
                <p className="xana-ai-error-message">{t('xanaAI.processingDialog.statusMessages.failed')}</p>
                <p className="xana-ai-error-details">{errorMessage}</p>
              </>
            ) : (
              <>
                <p>{t(`xanaAI.processingDialog.statusMessages.${currentState}`)}</p>
                <p>{t('xanaAI.processingDialog.statusMessages.pleaseWait')}</p>
              </>
            )}
          </div>
        </div>

        {/* FOOTER (now sibling, spans full width without hacks) */}
        {/* <div className="xana-ai-processing-footer">
          <Button className="xana-ai-discard-button global-button is-grey" onClick={onHide}>
            <span className="xana-ai-discard-content">
              <span>{t('xanaAI.processingDialog.buttons.discard')}</span>
              <img
                src="/button_icons/close_icon.svg"
                alt={t('xanaAI.accessibility.closeIcon')}
                className="xana-ai-discard-icon"
              />
            </span>
          </Button>

          <Button
            className={`ifx-global-button ${completed ? "is-primary" : ""}`}
            onClick={onComplete}
            disabled={!completed}
          >
            <span className="xana-ai-autocreate-content">
              <img
                src="/button_icons/xana-ai-logo.svg"
                alt={t('xanaAI.accessibility.xanaAILogo')}
                className="xana-ai-autocreate-icon"
              />
              <span>{t('xanaAI.processingDialog.buttons.autoCreateWithXanaAI')}</span>
            </span>
          </Button>
        </div> */}
      </div>
    </Dialog>
  );
};

export default XanaAIProcessingDialog;
