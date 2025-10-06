import React, { useState, useRef } from 'react';
import "../../styles/form-fields/file-uploader-large.css"
import Image from 'next/image';
import { useTranslation } from 'next-i18next';

type FileUploaderLargeProps = {
    onFileSelect: (file: File | null) => void;
  };

export default function FileUploaderLarge ({ onFileSelect }: FileUploaderLargeProps) {
    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { t } = useTranslation(['button']);
  
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = event.target.files ? event.target.files[0] : null;
      setFile(selectedFile);
      onFileSelect(selectedFile);
    };
  
    const handleDelete = () => {
      setFile(null);
      onFileSelect(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
  
    const handleUploadClick = () => {
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    };

  return (
    <div className="file_uploader_large">
      <div tabIndex={0} className={`upload-box ${file ? 'uploaded' : ''}`} onClick={handleUploadClick}>
        {file ? (
          <img src={URL.createObjectURL(file)} alt="Uploaded" className="uploaded-image" />
        ) : (
          <Image src="/form_icons/camera_large.svg" width={33} height={33} alt='camera_icon'/>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
      </div>
      <div className="upload-actions">
        {file ? (
          <>
            <div className="change_btn" onClick={handleUploadClick}>{t("button:change")}</div>
            <div className="delete_btn" onClick={handleDelete}>{t("button:delete")}</div>
          </>
        ) : (
          <span></span>
        )}
      </div>
    </div>
  );
}
