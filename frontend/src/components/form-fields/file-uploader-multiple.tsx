import React, { useState, useRef } from 'react';
import "../../styles/form-fields/file-uploader.css";
import Image from 'next/image';

type FileUploaderMultipleProps = {
    onFileSelect: (files: File[] | null) => void;
    accept: string;
};

export default function FileUploaderMultiple({ onFileSelect, accept }: FileUploaderMultipleProps) {
    const [files, setFiles] = useState<File[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const selectedFiles = Array.from(event.target.files);
            const updatedFiles = [...files, ...selectedFiles];
            setFiles(updatedFiles);
            onFileSelect(updatedFiles);
        }
    };

    const handleDelete = (index: number) => {
        const updatedFiles = files.filter((_, i) => i !== index);
        setFiles(updatedFiles);
        onFileSelect(updatedFiles.length > 0 ? updatedFiles : null);
        if (updatedFiles.length === 0 && fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleUploadClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    return (
        <div className="file_uploader_small">
            <div className="uploaded_files_wrapper">
                {files.map((file, index) => (
                    <div key={index} className="uploaded_file_chip">
                        <div>{file.name}</div>
                        <Image src="/form_icons/close_icon.svg" width={16} height={16} alt="cancel_icon" onClick={() => handleDelete(index)}/>
                    </div>
                ))}
                <div className="upload_button" onClick={handleUploadClick} tabIndex={0}>
                <Image src="/form_icons/add_icon.svg" width={16} height={16} alt="upload_icon" />
            </div>
            </div>
            <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                accept={accept}
                multiple
            />
        </div>
    );
}
