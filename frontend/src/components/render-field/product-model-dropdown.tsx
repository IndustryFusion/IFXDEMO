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
  preselectedProductName?: string | null;
}

const TemplateDropdown: React.FC<TemplateDropdownProps> = ({
  templates,
  modelObjects,
  onNodeSelect,
  templateName = "",
  disableTemplateSelection = false,
  onDraftSelect,
  source,
  preselectedProductName
}) => {
  const { t } = useTranslation(["asset"]);
  const overlayPanelRef = useRef<OverlayPanel>(null);
  const typeSwitchContainerRef = useRef<HTMLDivElement>(null);
  const [activeMode, setActiveMode] = useState<'productType' | 'draft'>('productType');
  const [selectedLabel, setSelectedLabel] = useState<string>(templateName);
  const [appendTarget, setAppendTarget] = useState<HTMLElement | null>(null);
  const [filteredTemplates, setFilteredTemplates] = useState<Record<string,any>[]>(templates);
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (preselectedProductName && !selectedLabel) {
      setSelectedLabel(preselectedProductName);
    }
  }, [preselectedProductName, selectedLabel]);
  useEffect(() => {
    if (typeSwitchContainerRef.current) {
      setAppendTarget(typeSwitchContainerRef.current);
    }
  }, [activeMode]);

  useEffect(() => {
    setFilteredTemplates(templates);
}, [templates, modelObjects, source]);

  const onTriggerClick = (e: MouseEvent<HTMLDivElement>) => {
    if (activeMode === 'productType' && !disableTemplateSelection && overlayPanelRef.current) {
      overlayPanelRef.current.toggle(e);
    }
  };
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
        <div className="dropdown-like-container" style={{padding: `${source === 'fromRelationship' ? "0px" : "14px 1.5rem"}`}}>
          <div className="label-and-input-wrapper flex align-items-center gap-2">
            {(source === 'fromProductModelPage' || source === 'fromCreateProductPage') &&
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
            }
        
            <div
            ref={typeSwitchContainerRef}
              className="dropdown-input"
              onClick={onTriggerClick}
            >
              <span>{selectedLabel || (source === 'fromProductModelPage' ? t("asset:selectProductType") : source === 'fromCreateProductPage' ? t("asset:selectProductModel") : "Select Product Type")}</span>
              <i className="pi pi-chevron-down dropdown-caret" />
            </div>
            {(source === 'fromProductModelPage' || source === 'fromCreateProductPage') &&
              <Button
                type="button"
                className="refresh-asset-btn"
                tooltip="Refresh templates"
                tooltipOptions={{ position: 'top' }}
                onMouseDown={(e: { stopPropagation: () => any; }) => e.stopPropagation()}   /* extra safety */
                onClick={handleRefresh}
                aria-label="Refresh templates"
              >   <i className="pi pi-refresh refresh-asset-icon"></i></Button>
            }
          </div>

          {!disableTemplateSelection && (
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
          templates={filteredTemplates}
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
            templates={filteredTemplates}
            modelObjects={modelObjects ?? []}
            onNodeSelect={handleNodeSelect}
            templateName={templateName}
            disableTemplateSelection={disableTemplateSelection}
            source={source}
            preselectedProductName={preselectedProductName}
          />
        )}
      
      </OverlayPanel>
    </>
  );
};

export default TemplateDropdown;
