import React from 'react';
import { Button } from "primereact/button";
import DraftList from './draft/asset-draft-list';
import TemplateSidebar from './template-side-bar/templates';
import "@/styles/toggle-side-bar.css";

interface Template {
  _id: string;
  name: string;
  parsedData: Record<string, any>;
}

interface Draft {
  _id: string;
  draft_type: string;
  type: string;
  draft_name: string;
  schema: any;
  properties: Record<string, any>;
  company_ifric_id: string;
  created_at: string;
}

interface ToggleSidebarProps {
  showDrafts: boolean;
  setShowDrafts: (value: boolean) => void;
  templates: Template[];
  onNodeSelect: (nodeType: 'template' | 'modelObject', data: any) => void;
  onDraftSelect?: (draft: Draft) => void;
  onDraftDelete?: (draftId: string) => void;
  onCreateNewDraft?: () => void;
  selectedDraftName?: string;
}

const ToggleSidebar: React.FC<ToggleSidebarProps> = ({
  showDrafts,
  setShowDrafts,
  templates,
  onNodeSelect,
  onDraftSelect,
  onDraftDelete,
  onCreateNewDraft,
  selectedDraftName
}) => {
  const handleDraftSelect = (draft: Draft) => {
    if (onDraftSelect) {
      const matchingTemplate = templates.find(template => 
        template.parsedData?.$id === draft.type || template.parsedData?.type === draft.type
      );

      if (matchingTemplate) {
        onNodeSelect('template', {
          ...matchingTemplate,
          parsedData: draft.schema || matchingTemplate.parsedData
        });
      }
      onDraftSelect(draft);
    }
  };

  return (
    <div className="sidebar-container">
      <div className="flex justify-between items-center">
        <h3 className="ml-3">{showDrafts ? 'Asset Drafts' : 'Templates'}</h3>
        <div className='toggle-button'> 
            <Button
              label={showDrafts ? 'Templates' : 'Asset Drafts'}
              onClick={() => setShowDrafts(!showDrafts)}
              className='btn'
          />
        </div>
      
      </div>
      
      {showDrafts ? (
        <DraftList
          onDraftSelect={handleDraftSelect}
          onDraftDelete={onDraftDelete}
          onCreateNewDraft={onCreateNewDraft}
          selectedDraftName={selectedDraftName}
        />
      ) : (
        <TemplateSidebar
          templates={templates}
          onTemplateSelect={(template) => onNodeSelect('template', template)}
        />
      )}
    </div>
  );
};

export default ToggleSidebar;