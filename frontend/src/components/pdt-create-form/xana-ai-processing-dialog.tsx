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
}

const XanaAIProcessingDialog: React.FC<XanaAIProcessingDialogProps> = ({
  visible,
  onHide,
  onComplete,
}) => {
  const { t } = useTranslation(['xana-ai-translations']);
  const [progress, setProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    if (!visible) {
      setProgress(0);
      setIsProcessing(true);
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

  return (
    <Dialog
      header={t('xanaAI.processingDialog.header')}
      visible={visible}
      onHide={onHide}
      className={`xana-ai-processing-dialog ${completed ? "completed" : ""}`}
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
            ) : (
              <h2>{t('xanaAI.processingDialog.title')}</h2>
            )}
          </div>

          {!completed && (
            <div className="xana-ai-progress-section">
              <ProgressBar value={progress} className="xana-ai-progress-bar" showValue={false} />
              <div className="xana-ai-progress-percentage">{Math.round(progress)}%</div>
            </div>
          )}

          <div className="xana-ai-status-messages">
            {completed ? (
              <p>{t('xanaAI.processingDialog.statusMessages.completed')}</p>
            ) : (
              <>
                <p>{t('xanaAI.processingDialog.statusMessages.processing')}</p>
                <p>{t('xanaAI.processingDialog.statusMessages.pleaseWait')}</p>
              </>
            )}
          </div>
        </div>

        {/* FOOTER (now sibling, spans full width without hacks) */}
        <div className="xana-ai-processing-footer">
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
        </div>
      </div>
    </Dialog>
  );
};

export default XanaAIProcessingDialog;
