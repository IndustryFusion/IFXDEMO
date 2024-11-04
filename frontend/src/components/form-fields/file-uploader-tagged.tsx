import React, { useState, useRef } from 'react';
import "../../styles/form-fields/file-uploader.css";
import Image from 'next/image';

type FileUploaderTaggedProps = {
    onFileSelect: (files: File[] | null) => void;
    accept: string;
};

export default function FileUploaderTagged({ onFileSelect, accept }: FileUploaderTaggedProps) {
    const [files, setFiles] = useState<File[]>([]); 
    const [tags, setTags] = useState<{ [key: string]: string }>({}); 
    const [showTagInput, setShowTagInput] = useState<{ [key: string]: boolean }>({});
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFiles = event.target.files ? Array.from(event.target.files) : [];
        const updatedFiles = [...files, ...selectedFiles];
        setFiles(updatedFiles);
        onFileSelect(updatedFiles);
    };

    const handleDelete = (fileToDelete: File) => {
        const updatedFiles = files.filter((file) => file !== fileToDelete);
        setFiles(updatedFiles);
        const { [fileToDelete.name]: _, ...updatedTags } = tags;
        const { [fileToDelete.name]: __, ...updatedShowTagInput } = showTagInput;
        setTags(updatedTags);
        setShowTagInput(updatedShowTagInput);
        onFileSelect(updatedFiles);
    };

    const handleUploadClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleTagClick = (file: File, event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        event.preventDefault();
        setShowTagInput((prev) => ({
            ...prev,
            [file.name]: !prev[file.name],
        }));
    };

    const handleTagChange = (event: React.ChangeEvent<HTMLInputElement>, file: File) => {
        setTags((prev) => ({
            ...prev,
            [file.name]: event.target.value,
        }));
    };

    return (
        <div className="file_uploader_small">
            <div className="file_uploader_buttons">
            <div className="uploaded_file_wrapper">
                {files.map((file) => (
                        <div key={file.name} className="uploaded_file_cover">
                            <div className="uploaded_file_chip">
                                <div>{file.name}</div>
                                <Image src="/form_icons/close_icon.svg" width={16} height={16} alt="cancel_icon" onClick={() => handleDelete(file)}/>
                            </div>
                            <div className="tag_group_wrapper">
                                {showTagInput[file.name] && (
                                    <input
                                        type="text"
                                        className="tag_input"
                                        value={tags[file.name] || ''}
                                        onChange={(e) => handleTagChange(e, file)}
                                        placeholder="Enter metadata"
                                    />
                                )}
                                <button className="icon_button" onClick={(e) => handleTagClick(file, e)}>
                                    {showTagInput[file.name] ? (
                                        <Image src="/form_icons/save_icon.svg" width={16} height={16} alt="save_icon" />
                                    ) : (
                                        <Image src="/form_icons/tag_icon.svg" width={16} height={16} alt="tag_icon" />
                                    )}
                                </button>
                            </div>
                        </div>
                ))}
                <div className="upload_button" onClick={handleUploadClick} tabIndex={0}>
                    <Image src="/form_icons/add_icon.svg" width={16} height={16} alt="plus_icon" />
                </div>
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
