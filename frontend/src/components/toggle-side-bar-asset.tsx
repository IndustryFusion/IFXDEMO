import React, { memo, useEffect, useState } from 'react';
import { Button } from "primereact/button";
import DraftList from './draft/asset-draft-list';
import TemplateSidebar from './template-side-bar/template-model-object-tree';
import "@/styles/toggle-side-bar.css"
import { useTranslation } from 'next-i18next';
interface Template {
  _id: string;
  name: string;
  parsedData: Record<string, any>;
}

interface ModelObject {
  _id: string;
  name: string;
  type: string;
}
interface ToggleSidebarProps {
  showDrafts: boolean;
  setShowDrafts: (value: boolean) => void;
  templates: Template[];
  modelObjects: ModelObject[];
  onNodeSelect: (nodeType: 'template' | 'modelObject', data: any) => void;
  onDraftSelect?: (draftId: string) => void;
  onDraftDelete?: (draftId: string) => void;
  onCreateNewDraft?: () => void;
  selectedDraftName?: string;
  preselectedProductName?: string | null;
}

const ToggleSidebar: React.FC<ToggleSidebarProps>  = React.memo(({ 
  showDrafts, 
  setShowDrafts, 
  templates, 
  modelObjects, 
  onNodeSelect, 
  onDraftSelect,
  onDraftDelete,
  onCreateNewDraft,
  selectedDraftName,
  preselectedProductName
}) => {
  const { t } = useTranslation(["asset"]);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const handleViewToggle = (value: boolean) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setShowDrafts(value);
      setIsTransitioning(false);
    }, 100);
  };
  const [isCollapsed, setIsCollapsed] = useState(true)
  useEffect(() => {
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleResize = () => {
    const width = window.innerWidth;
    if (width <= 1024) {
      setIsCollapsed(true);
    }
  };
  const toggleCollapse = () => {
    setIsCollapsed(prev => !prev);
  };
  return (
    <div className={`template-sidebar-create-asset ${isCollapsed ? 'collapsed' : 'expanded'}`}>
      {isCollapsed ? (
        <img 
          src="/sidebar/sidebar_expand_icon.svg" 
          width={24}
            height={24}
          alt="expand_icon" 
          className="sidebar_toggle_icon sidebar_open"
          onClick={toggleCollapse}
        />
      ) : (
        <img 
          src="/sidebar/sidebar_collapse_icon.svg" 
           width={24}
            height={24}
          alt="collapse_icon" 
          className="sidebar_toggle_icon sidebar_close"
          onClick={toggleCollapse}
        />
      )}

      <div className={`sidebar-container-asset ${isCollapsed ? 'hidden' : ''}`}>
        <div className="sidebar-header-asset">
          {/* <h3 className='ml-3'>{showDrafts ? t("asset:productDrafts") : t("asset:templates")}</h3> */}
          <Button
            label={t("asset:templates")}
            className={`model_draft_switch_button ${showDrafts ? "" : "active"}`}
            onClick={()=>handleViewToggle(false)}
            disabled={isTransitioning}
          />
          <Button
            label={t("asset:productDrafts")}
            className={`model_draft_switch_button ${showDrafts ? "active" : ""}`}
            onClick={()=>handleViewToggle(true)}
            disabled={isTransitioning}
          />
        </div>
        <div className="sidebar-content-model">
        {!showDrafts ? (
          <TemplateSidebar
            templates={templates.map((t) => ({ ...t, ...t.parsedData }))}
            modelObjects={modelObjects}
            onNodeSelect={onNodeSelect}
            templateName=""
            preselectedProductName={preselectedProductName}
          />
        ) : (
          <DraftList
            onDraftSelect={onDraftSelect}
            onDraftDelete={onDraftDelete}
            onCreateNewDraft={onCreateNewDraft}
            isDraftsView={showDrafts}
            selectedDraftName={selectedDraftName}
            className=''
          />
        )}
        </div>
      </div>
    </div>
  );
});

export default ToggleSidebar;