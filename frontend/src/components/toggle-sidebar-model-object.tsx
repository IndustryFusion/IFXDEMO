import React, { useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import ModelDraftList from '@/components/draft/model-draft-list';
import TemplateSidebar from '@/components/template-side-bar/template-model-object-tree';
import "@/styles/toggle-model-sidebar.css"
import { useTranslation } from 'next-i18next';

interface ToggleSidebarModelObjectProps {
  showDrafts: boolean;
  setShowDrafts: (value: boolean) => void;
  templates: any[];
  modelObjects: any[];
  onNodeSelect: (nodeType: 'template' | 'modelObject', data: any) => void;
  onDraftSelect: (draftId: string) => void;
  onDraftDelete: (draftId: string) => void;
  onCreateNewDraft: () => void;
  selectedDraftName: string | null;
}

const ToggleSidebarModelObject: React.FC<ToggleSidebarModelObjectProps> = ({
  showDrafts,
  setShowDrafts,
  templates,
  modelObjects,
  onNodeSelect,
  onDraftSelect,
  onDraftDelete,
  onCreateNewDraft,
  selectedDraftName,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const { t } = useTranslation(["overview"]);



  return (
    <div className={`template-sidebar-model ${isCollapsed ? 'collapsed' : 'expanded'}`}>
      {isCollapsed ? (
        <img 
          src="/sidebar/sidebar_expand_icon.svg" 
          width={24} 
          height={24}
          alt="expand_icon" 
          className="sidebar_toggle_icon1"
          onClick={() => setIsCollapsed(false)}
        />
      ) : (
        <img 
          src="/sidebar/sidebar_collapse_icon.svg" 
          width={24} 
          height={24}
          alt="collapse_icon" 
          className="sidebar_toggle_icon1 sidebar_close"
          onClick={() => setIsCollapsed(true)}
        />
      )}

      <div className={`sidebar-container-model ${isCollapsed ? 'hidden' : ''}`}>
        <div className="sidebar-header-model">
          {/* <h3 className=''>{showDrafts ? t("overview:model_drafts") : t("overview:model_objects")}</h3> */}
          <Button
            label={t("overview:model_objects")}
            className={`model_draft_switch_button ${showDrafts ? "" : "active"}`}
            onClick={() => setShowDrafts(false)}
          />
          <Button
            label={t("overview:model_drafts")}
            className={`model_draft_switch_button ${showDrafts ? "active" : ""}`}
            onClick={() => setShowDrafts(true)}
          />
        </div>

        <div className="sidebar-content-model">
          {!showDrafts ? (
            <TemplateSidebar
              templates={templates}
              modelObjects={modelObjects}
              onNodeSelect={onNodeSelect}
              templateName=""
            />
          ) : (
            <ModelDraftList
              onDraftSelect={onDraftSelect}
              onDraftDelete={onDraftDelete}
              onCreateNewDraft={onCreateNewDraft}
              selectedDraftName={selectedDraftName}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ToggleSidebarModelObject;
