import React, { useState, useRef } from 'react';
import "../../styles/form-fields/file-uploader.css";
import Image from 'next/image';

type FileUploaderMultipleProps = {
    onFileSelect: (files: File[] | null) => void;
    accept: string;
};

export default function FileUploaderMultiple({ onFileSelect, accept }: FileUploaderMultipleProps) {
    const [files, setFiles] = useState<File[]>([]);  // Updated to hold multiple files
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files) {
            const selectedFiles = Array.from(event.target.files);  // Convert FileList to array
            const updatedFiles = [...files, ...selectedFiles];  // Append new files to the existing state
            setFiles(updatedFiles);
            onFileSelect(updatedFiles);  // Pass the updated array of files
        }
    };

    const handleDelete = (index: number) => {
        const updatedFiles = files.filter((_, i) => i !== index);  // Remove the specific file by index
        setFiles(updatedFiles);
        onFileSelect(updatedFiles.length > 0 ? updatedFiles : null);  // Pass updated files or null if empty
        if (updatedFiles.length === 0 && fileInputRef.current) {
            fileInputRef.current.value = '';  // Clear the input when no files remain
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
                    <div key={index} className="uploaded_file_chip" onClick={() => handleDelete(index)}>
                        <div>{file.name}</div>
                        <Image src="/form_icons/close_icon.svg" width={16} height={16} alt="cancel_icon" />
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
