import React, { useEffect, useRef, useState } from "react";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";
import { Checkbox } from "primereact/checkbox";
import { FileUpload } from "primereact/fileupload";
import { Message } from "primereact/message";
import { useTranslation } from "next-i18next";
import "@/styles/pdt-form/xana-ai-dialog.css";

interface XanaAIDialogProps {
  visible: boolean;
  onHide: () => void;
  onProcessDocuments: (files: File[]) => void;
}

type FileStatus = {
  progress: number;
  status: "uploading" | "processed";
};

const MAX_PER_FILE_BYTES = 100 * 1024 * 1024; // 100 MB
const MAX_FILES = 10;

const XanaAIDialog: React.FC<XanaAIDialogProps> = ({
  visible,
  onHide,
  onProcessDocuments,
}) => {
  const { t } = useTranslation(["xana-ai-translations"]);
  const [files, setFiles] = useState<File[]>([]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const fileUploadRef = useRef<FileUpload>(null);
  const nativeInputRef = useRef<HTMLInputElement>(null);
  const suppressNextClear = useRef(false);

  const [errors, setErrors] = useState<string[]>([]);

  const [fileStates, setFileStates] = useState<Record<string, FileStatus>>({});
  const timersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    return () => {
      Object.values(timersRef.current).forEach((id) => window.clearInterval(id));
      timersRef.current = {};
    };
  }, []);

  const pushErrors = (msgs: string[]) => {
    if (!msgs.length) return;
    setErrors((prev) => [...prev, ...msgs]);
    window.setTimeout(() => {
      setErrors((prev) => prev.slice(msgs.length));
    }, 6000);
  };

  const startFakeUpload = (f: File) => {
    if (fileStates[f.name]) return;
    setFileStates((prev) => ({ ...prev, [f.name]: { progress: 1, status: "uploading" } }));
    const id = window.setInterval(() => {
      setFileStates((prev) => {
        const cur = prev[f.name];
        if (!cur) return prev;
        const next = Math.min(cur.progress + Math.random() * 18 + 7, 100);
        const done = next >= 100;
        const updated: Record<string, FileStatus> = {
          ...prev,
          [f.name]: { progress: done ? 100 : Math.floor(next), status: done ? "processed" : "uploading" },
        };
        if (done) {
          window.clearInterval(timersRef.current[f.name]);
          delete timersRef.current[f.name];
        }
        return updated;
      });
    }, 400 + Math.random() * 300);
    timersRef.current[f.name] = id;
  };

  const stopAndRemoveFileState = (name: string) => {
    if (timersRef.current[name]) {
      window.clearInterval(timersRef.current[name]);
      delete timersRef.current[name];
    }
    setFileStates((prev) => {
      const { [name]: _, ...rest } = prev;
      return rest;
    });
  };

  const formatBytes = (bytes: number) => {
    if (!bytes) return "0 B";
    const k = 1024,
      sizes = ["B", "kB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(i ? 2 : 0)} ${sizes[i]}`;
  };

  const isPdf = (file: File) => {
    const extOk = file.name.toLowerCase().endsWith(".pdf");
    const mimeOk = (file.type || "").toLowerCase() === "application/pdf";

    return extOk || mimeOk;
  };

  const validateIncoming = (incoming: File[], already: File[]) => {
    const errs: string[] = [];
    const existingNames = new Set(already.map((f) => f.name));

    let unique = incoming.filter((f) => !existingNames.has(f.name));


    const valid: File[] = [];
    for (const f of unique) {
      if (!isPdf(f)) {
        errs.push(`${f.name}: Unsupported type`);
        continue;
      }
      if (f.size > MAX_PER_FILE_BYTES) {
        errs.push(`${f.name}: File too large.`);
        continue;
      }
      valid.push(f);
    }


    const slots = Math.max(0, MAX_FILES - already.length);
    const allowed = valid.slice(0, slots);

    if (valid.length > slots) {
      errs.push(`Only ${MAX_FILES} files allowed.`);
    }

    return { allowed, errs };
  };

  const handleFileSelect = (event: any) => {
    const list = (event?.target?.files || event?.files || []) as FileList | File[];
    const added = Array.from(list) as File[];

    setFiles((prev) => {
      const { allowed, errs } = validateIncoming(added, prev);
      pushErrors(errs);
      allowed.forEach(startFakeUpload);
      return [...prev, ...allowed];
    });

    suppressNextClear.current = true;
    setTimeout(() => fileUploadRef.current?.clear(), 0);

    if (event?.target?.type === "file") event.target.value = null;
  };

  const removeByName = (name: string) => {
    const fileState = fileStates[name];
    const isUploading = fileState?.status === "uploading";

    if (isUploading) {
      const confirmed = window.confirm(
        t("xanaAI.dialog.upload.cancelUploadConfirm", { fileName: name })
      );
      if (!confirmed) return;
    }

    setFiles((prev) => prev.filter((f) => f.name !== name));
    stopAndRemoveFileState(name);
  };

  const handleClearAll = () => {
    setFiles([]);
    Object.keys(fileStates).forEach(stopAndRemoveFileState);
  };

  const handlePrimeClear = () => {
    if (suppressNextClear.current) {
      suppressNextClear.current = false;
      return;
    }
    handleClearAll();
  };

  const isProcessDisabled = files.length === 0 || !agreedToTerms;

  const renderRow = (file: File) => {
    const st = fileStates[file.name];
    const uploading = st?.status === "uploading";
    const processed = st?.status === "processed";
    const pct = Math.max(0, Math.min(100, Math.floor(st?.progress ?? 0)));

    return (
      <div className="xai-file-row" key={file.name}>
        <div className="xai-status-col">
          <div
            className={
              uploading
                ? "xai-status-ring xai-anim-spin"
                : processed
                ? "xai-status-check"
                : "xai-status-ring"
            }
            aria-hidden
          />
        </div>

        <div className="xai-file-icon">
          <img src="/button_icons/file-02-xana.svg" alt="" />
        </div>

        <div className="xai-file-main">
          <div className="xai-file-name-row">
            <div className="xai-file-name">{file.name}</div>
            <button
              type="button"
              className="xai-remove xai-remove-inline"
              onClick={() => removeByName(file.name)}
              aria-label={`Remove ${file.name}`}
              title={uploading ? t("xanaAI.dialog.upload.cancelUpload") : t("xanaAI.dialog.upload.remove")}
            >
              ×
            </button>
          </div>

          <div className="xai-file-meta">
            <span className="xai-size">{formatBytes(file.size)}</span>
            {uploading && <span className="xai-dot">·</span>}
            {uploading && (
              <span className="xai-status-text">
                {t("xanaAI.dialog.upload.uploading")} {pct}%
              </span>
            )}
            {processed && <span className="xai-status-text">{t("xanaAI.dialog.upload.processed")}</span>}
          </div>
        </div>
      </div>
    );

  };

  return (
    <Dialog
      header={t("xanaAI.dialog.header")}
      visible={visible}
      onHide={onHide}
      className="xana-ai-dialog"
      style={{ width: "950px" }}
      closable
      draggable={false}
      resizable={false}
    >
      <div className="xana-ai-dialog-content">
        <Message
          severity="info"
          text={<> <span className="xana-info-bold">{t("xanaAI.dialog.infoBanner.boldText")}</span>
          {t("xanaAI.dialog.infoBanner.regularText")}</>}
          className="xana-ai-info-banner"
        >
        </Message>

        <div className="xana-ai-instructions">
          <p>{t("xanaAI.dialog.instructions.description")}</p>
        </div>

        <div className="xana-ai-upload-section">
          <h4>{t("xanaAI.dialog.instructions.title")}</h4>

          <FileUpload
            ref={fileUploadRef}
            mode="advanced"
            name="xana-ai-files"
            accept=".pdf"
            maxFileSize={MAX_PER_FILE_BYTES}
            multiple
            customUpload
            onSelect={handleFileSelect}
            onClear={handlePrimeClear}
            className="xana-ai-file-upload xai-hide-buttonbar"
            emptyTemplate={
              <div className="xana-ai-upload-content">
                <div
                  className="xana-ai-upload-area"
                  role="button"
                  tabIndex={0}
                  onClick={() => nativeInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") nativeInputRef.current?.click();
                  }}
                >
                  <div className="xana-ai-upload-icon">
                    <img
                      src="/button_icons/upload-01.svg"
                      alt={t("xanaAI.accessibility.uploadIcon")}
                    />
                  </div>
                  <div className="xana-ai-upload-text">
                    <div>
                      <span className="click-text">
                        {t("xanaAI.dialog.upload.clickText")}
                      </span>
                      <span className="drag-text">
                        {" "}
                        {t("xanaAI.dialog.upload.dragText")}
                      </span>
                    </div>
                    <p className="types-xana-ai">
                      {t("xanaAI.dialog.upload.fileTypeRestriction")} (Max {MAX_FILES} files, 100
                      MB / file)
                    </p>
                  </div>
                </div>

                <input
                  ref={nativeInputRef}
                  type="file"
                  multiple
                  accept=".pdf"
                  onChange={handleFileSelect}
                  style={{ display: "none" }}
                  aria-hidden="true"
                  tabIndex={-1}
                />
              </div>
            }
          />

          {/* Error messages */}
          {errors.length > 0 && (
            <div className="xai-error-stack" style={{ marginTop: 12, width: "100%" }}>
              {errors.map((msg, idx) => (
                <Message key={`${msg}-${idx}`} severity="error" text={msg} />
              ))}
            </div>
          )}

          {/* Our custom file list BELOW the dropzone */}
          {files.length > 0 && <div className="xai-file-list">{files.map(renderRow)}</div>}
        </div>

        <div className="xana-ai-terms">
          <Checkbox
            inputId="terms-checkbox"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(!!e.checked)}
          />
          <label htmlFor="terms-checkbox" className="xana-ai-terms-label">
            {t("xanaAI.dialog.terms.checkboxLabel")}
          </label>
        </div>

        <div className="xana-ai-dialog-footer">
          <Button
            className="xana-ai-discard-button global-button is-grey"
            onClick={() => {
              handleClearAll();
              setAgreedToTerms(false);
              fileUploadRef.current?.clear();
              onHide();
            }}
          >
            <span className="xana-ai-discard-content">
              <span>{t("xanaAI.dialog.buttons.discard")}</span>
              <img
                src="/button_icons/close_icon.svg"
                alt={t("xanaAI.accessibility.closeIcon")}
                className="xana-ai-discard-icon"
              />
            </span>
          </Button>
          <Button
            className="ifx-global-button"
            onClick={() => onProcessDocuments(files)}
            disabled={isProcessDisabled}
          >
            <span className="xana-ai-process-content">
              <img
                src="/button_icons/xana-ai-logo.svg"
                alt={t("xanaAI.accessibility.xanaAILogo")}
                className="xana-ai-process-icon"
              />
              <span>{t("xanaAI.dialog.buttons.processDocuments")}</span>
            </span>
          </Button>
        </div>
      </div>
    </Dialog>
  );
};

export default XanaAIDialog;
