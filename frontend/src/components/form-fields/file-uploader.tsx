import React, { useState, useRef } from 'react';
import "../../styles/form-fields/file-uploader.css"
import Image from 'next/image';

type FileUploaderProps = {
    onFileSelect: (file: File | null) => void;
    accept: string;
};

export default function FileUploaderSmall({ onFileSelect, accept }: FileUploaderProps) {
    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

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
        <div className="file_uploader_small">
            <div>
                {file && (
                    <div className="uploaded_file_chip" onClick={handleDelete}>
                        <div>{file.name}</div>
                        <Image src="/form_icons/close_icon.svg" width={16} height={16} alt='cancel_icon' />
                    </div>
                )}
            </div>
            <div className="upload_button" onClick={handleUploadClick} tabIndex={0}>
                <Image src="/form_icons/upload_icon.svg" width={16} height={16} alt='upload_icon' />
                <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileChange}
                    style={{ display: 'none' }} accept={accept}
                />
            </div>
        </div>
    );
}
