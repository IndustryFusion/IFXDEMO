import React, { useRef, useState, MouseEvent, useEffect } from 'react';
import { Button } from 'primereact/button';
import { useDispatch } from 'react-redux';
import { fetchTemplates } from '@/redux/templates/templatesSlice'
import type { AppDispatch } from '@/redux/store';   
import { OverlayPanel } from 'primereact/overlaypanel';
import TemplateSidebar from '@/components/template-side-bar/template-model-object-tree';
import { useTranslation } from 'next-i18next';
import "@/styles/template-dropdown-tree.css";
import TemplateDraftTree from './product-draft-tree';

interface TemplateDropdownProps {
  templates: any[];
  modelObjects: any[];
  onNodeSelect: (
    nodeType: 'template' | 'modelObject',
    data: any,
    templateData?: any
  ) => void;
  templateName?: string;
  disableTemplateSelection?: boolean;
  onDraftSelect: (draft: any) => void;
  source?: string;
}

const TemplateDropdown: React.FC<TemplateDropdownProps> = ({
  templates,
  modelObjects,
  onNodeSelect,
  templateName = "",
  disableTemplateSelection = false,
  onDraftSelect,
  source
}) => {
  const { t } = useTranslation(["asset"]);
  const overlayPanelRef = useRef<OverlayPanel>(null);
  const typeSwitchContainerRef = useRef<HTMLDivElement>(null);
  const [activeMode, setActiveMode] = useState<'productType' | 'draft'>('productType');
  const [selectedLabel, setSelectedLabel] = useState<string>("");
  const [appendTarget, setAppendTarget] = useState<HTMLElement | null>(null);
  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    if (templateName) setSelectedLabel(templateName);
  }, [templateName]);
  useEffect(() => {
    if (typeSwitchContainerRef.current) {
      setAppendTarget(typeSwitchContainerRef.current);
    }
  }, [activeMode]);

  const onTriggerClick = (e: MouseEvent<HTMLDivElement>) => {
    if (activeMode === 'productType' && !disableTemplateSelection && overlayPanelRef.current) {
      overlayPanelRef.current.toggle(e);
    }
  };
  const visibleTemplates = React.useMemo(() => {
    if (source!="productType") return templates;
     return templates.filter(tpl => {
         const id = tpl?.parsedData?.$id ?? tpl.$id ?? tpl._id;
         return modelObjects.some(obj => obj.type === id);
        });
  }, [templates, modelObjects, source]);
  const getLabelText = () => {
    if (activeMode === 'productType' && source === 'fromProductModelPage') {
      return t("asset:productType");
    }
    return t("asset:productModel");
  };
  const handleNodeSelect = (
    nodeType: 'template' | 'modelObject',
    data: any,
    templateData?: any
  ) => {
     const label = data.title || data.product_name || t('common:unnamed');
     setSelectedLabel(label);
    onNodeSelect(nodeType, data, templateData);  
     overlayPanelRef.current?.hide();
  };

  const handleRefresh = (e: React.MouseEvent<HTMLButtonElement>) => {
  
      e.preventDefault();
      e.stopPropagation();
      dispatch(fetchTemplates());
  };
  
  return (
    <>
      {activeMode === 'productType' && (
        <div className="dropdown-like-container">
          <div className="label-and-input-wrapper flex align-items-center gap-2">
            <label className="dropdown-label1">
              {getLabelText()}
              <span className="global-required-asterisk">*</span>
              <img
                src="/render-form/info_icon.svg"
                width="16"
                height="16"
                alt={t("common:info")}
                className="mandatory-icon"
                data-pr-tooltip={t("common:mandatoryField")}
                data-pr-position="right"
                style={{ marginLeft: '4px', verticalAlign: 'middle' }}
              />
            </label>
        
            <div
            ref={typeSwitchContainerRef}
              className="dropdown-input"
              onClick={onTriggerClick}
            >
              <span>{selectedLabel || (source === 'fromProductModelPage' ? t("asset:selectProductType") : t("asset:selectProductModel"))}</span>
              <i className="pi pi-chevron-down dropdown-caret" />
            </div>
            <Button
              type="button"
              className="refresh-asset-btn"
              tooltip="Refresh templates"
              tooltipOptions={{ position: 'top' }}
              onMouseDown={(e: { stopPropagation: () => any; }) => e.stopPropagation()}   /* extra safety */
              onClick={handleRefresh}
              aria-label="Refresh templates"
            >   <i className="pi pi-refresh refresh-asset-icon"></i></Button>
          </div>

          {!disableTemplateSelection && source!="productType" && (
            <div className="choose-from-drafts">
              <button onClick={() => setActiveMode('draft')} className='global-button is-link mode_selection_link'>{t("asset:chooseFromSavedDraft")}</button>
            </div>
          )}
        </div>
      )}

      {activeMode === 'draft' && (
        <TemplateDraftTree
          onDraftSelect={(draft) => {
            if (draft && draft._id) {
              onDraftSelect(draft);
              setSelectedLabel(draft.draft_name);
            }
          }}
          disabled={disableTemplateSelection}
          setActiveMode={setActiveMode}
          source={source}
        />
      )}

      <OverlayPanel
        ref={overlayPanelRef}
        appendTo={appendTarget}
        className="global_dropdown_panel match-dropdown-width"
      >
       
        {activeMode === 'productType' && (
          <TemplateSidebar
            templates={visibleTemplates}
            modelObjects={modelObjects}
            onNodeSelect={handleNodeSelect}
            templateName={templateName}
            disableTemplateSelection={disableTemplateSelection}
            autoExpand={true}      
          />
        )}
      
      </OverlayPanel>
    </>
  );
};

export default TemplateDropdown;
