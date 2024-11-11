import React, { useState, useEffect, ChangeEvent } from 'react';
import { InputText } from 'primereact/inputtext';
import "@/styles/draft/draft-name-editor.css"
interface DraftNameEditorProps {
  draftName: string;
  onDraftNameChange: (newName: string) => void;
  visible: boolean;
}

const DraftNameEditor:React.FC<DraftNameEditorProps>  = ({ draftName, onDraftNameChange, visible }) => {
  const [localDraftName, setLocalDraftName] = useState(draftName);

  useEffect(() => {
    setLocalDraftName(draftName);
  }, [draftName]);


  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setLocalDraftName(e.target.value);
  };

  const handleBlur = () => {
    if (localDraftName !== draftName) {
      onDraftNameChange(localDraftName);
    }
  };

  if (!visible) return null;

  return (
    <div className="draft-name-editor">
      <h4 className='draft-'>Draft Name</h4>
      <InputText
        value={localDraftName}
        onChange={handleInputChange}
        onBlur={handleBlur}
        placeholder="Enter draft name..."
        className="draft-name-input"
      />
    </div>
  );
};

export default DraftNameEditor;
