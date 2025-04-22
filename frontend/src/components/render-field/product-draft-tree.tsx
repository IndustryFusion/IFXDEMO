import React, { useEffect, useRef, useState, MouseEvent } from 'react';
import { Tree } from 'primereact/tree';
import { OverlayPanel } from 'primereact/overlaypanel';
import { InputText } from 'primereact/inputtext';
import { useDispatch, useSelector } from 'react-redux';
import { fetchModelDrafts } from '@/redux/draft/modelDraftByCompanyIfricId';
import { RootState } from '@/redux/store';
import { useTranslation } from 'next-i18next';
import { getAssetTypeDisplay } from '@/utility/form-util';
import { filterAndHighlightTreeDataDraft } from '@/utility/tree-structure-template-modelObject';
import '@/styles/template-dropdown-tree.css';
import { TreeNode } from 'primereact/treenode';
import { fetchDrafts } from '@/redux/draft/assetDraftByCompanyIfricId';

interface DraftTreeProps {
  onDraftSelect: (draft: any) => void;
  selectedDraftName?: string;
  disabled?: boolean;
  setActiveMode: (mode: 'productType' | 'draft') => void;
  source?: string;
}

const TemplateDraftTree: React.FC<DraftTreeProps> = ({ 
  onDraftSelect, 
  disabled = false, 
  setActiveMode,
  source 
}) => {
  const overlayPanelRef = useRef<OverlayPanel>(null);
  const typeSwitchContainerRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();
  const { drafts: modelDrafts } = useSelector((state: RootState) => state.modelDrafts);
  const { drafts: assetDrafts } = useSelector((state: RootState) => state.assetDrafts);
  const { t } = useTranslation(['asset']);
  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [selectedLabel, setSelectedLabel] = useState<string>('');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [expandedKeys, setExpandedKeys] = useState<{ [key: string]: boolean }>({});
  const [originalTreeData, setOriginalTreeData] = useState<TreeNode[]>([]);
  
  const draftsToProcess = (source === 'fromCreateProductPage' || source === 'fromCreateProductBatchPage') 
    ? assetDrafts 
    : modelDrafts;

  useEffect(() => {
    if (source === 'fromCreateProductPage' || source === 'fromCreateProductBatchPage') {
      dispatch(fetchDrafts({ toast: null }));
    } else {
      dispatch(fetchModelDrafts({ toast: null }));
    }
  }, [dispatch, source]);

  useEffect(() => {
    if (!draftsToProcess || draftsToProcess.length === 0) return;
    
    const groupedDrafts: Record<string, TreeNode> = {};
 
    draftsToProcess.forEach((draft) => {
      const type = draft.type ;

      if (!groupedDrafts[type]) {
        groupedDrafts[type] = {
          key: type,
          label: getAssetTypeDisplay(type),
          selectable: false,
          children: [],
        };
      }

      groupedDrafts[type].children!.push({
        key: draft._id,
        label: draft.draft_name,
        data: draft,
        icon: 'pi pi-file',
        selectable: true,
      });
    });

    const finalTree = Object.values(groupedDrafts);
    setTreeData(finalTree);
    setOriginalTreeData(finalTree);
  }, [draftsToProcess, t]);

  useEffect(() => {
    filterAndHighlightTreeDataDraft(
      searchTerm,
      originalTreeData,
      () => originalTreeData,
      setTreeData,
      setExpandedKeys
    );
  }, [searchTerm, originalTreeData]);

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!disabled) {
      overlayPanelRef.current?.toggle(e);
    }
  };

  const findNodeByKey = (nodes: TreeNode[], key: string): TreeNode | null => {
    for (const node of nodes) {
      if (node.key === key) return node;
      if (node.children) {
        const childMatch = findNodeByKey(node.children, key);
        if (childMatch) return childMatch;
      }
    }
    return null;
  };

  return (
    <div className={`dropdown-like-container ${disabled ? 'disabled' : ''}`}>
      <div className="label-and-input-wrapper">
        <label className="dropdown-label1">
          {t("asset:productModelDraft")}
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
          className={`dropdown-input ${disabled ? 'disabled' : ''}`}
          onClick={handleClick}
        >
          <span>{selectedLabel || t("asset:selectDraft")}</span>
          <i className="pi pi-chevron-down dropdown-caret" />
        </div>
      </div>

      <div className="choose-from-product-type toggle-link-right">
        <button onClick={() => setActiveMode('productType')} className='global-button is-link mode_selection_link'>{t("asset:chooseFromProductModel")}</button>
      </div>

      <OverlayPanel appendTo={typeSwitchContainerRef.current} ref={overlayPanelRef} className="global_dropdown_panel match-dropdown-width" >
        <div className="product_models_search_input">
          <div className="search-box">
            <InputText
              placeholder={t("asset:search_template")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full template-search"
            />
            <i className="pi pi-search search-icon" />
          </div>
        </div>

        <Tree
          value={treeData}
          selectionMode="single"
          selectionKeys={selectedKey}
          onSelectionChange={(e) => {
            const key = e.value;
            setSelectedKey(key);

            const node = findNodeByKey(treeData, key);
            if (node?.data) {
              setSelectedLabel(node.label || '');
              onDraftSelect(node.data);
            }
          }}
          expandedKeys={expandedKeys}
          onToggle={(e) => setExpandedKeys(e.value)}
          className="templates-tree-container"
        />
      </OverlayPanel>
    </div>
  );
};

export default TemplateDraftTree;