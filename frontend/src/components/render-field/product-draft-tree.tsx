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
import { getAllTemplatesByLeafType } from "@/utility/templates";
import LoadingCircle from "../loading-circle";
import { updateModelDraftTree, updateProductDraftTree } from '@/redux/treeData/treeDataSlice';
import { getModelDraftTypes, getAssetDraftTypes } from "@/utility/product-drafts";
import { getCompanyIfricId } from "@/utility/asset";

interface DraftTreeProps {
  onDraftSelect: (draft: any) => void;
  selectedDraftName?: string;
  disabled?: boolean;
  setActiveMode: (mode: 'productType' | 'draft') => void;
  source?: string;
  templates: Record<string,any>[];
}

export const transformDrafts = (
  templateType: string,
  nodes: any[]
): TreeNode[] => {
  const normalize = (str: string) => str.trim().toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
  return nodes
    .filter((node) => normalize(node.type) === normalize(templateType))
    .map((node) => ({
      key: node._id,
      label: node.draft_name || "Unnamed Draft",
      data: node,
      icon: "pi pi-file",
      selectable: true,
    }));
};

export const buildTreeFromPathsForDrafts = (templates: any[], drafts: Record<string,any>[]): TreeNode[] => {
  const root: TreeNode[] = [];

  for (const template of templates) {
    const path = template.fullPath?.split(" > ");

    if (!path?.length) continue;


    // === Normal hierarchy build with modelObject children ===
    let currentLevel = root;

    for (let i = 0; i < path.length; i++) {
      const label = path[i];
      const isLeaf = i === path.length - 1;

      let node = currentLevel.find((n) => n.label === label);

      if (!node) {
        node = {
          key: isLeaf ? template.id : label + "-" + Math.random(),
          label,
          selectable: false,
        };
        if (isLeaf) {
          node.children = transformDrafts(
            template.id,
            drafts
          );
        } else {
          node.children = [];
        }

        currentLevel.push(node);
      }

      if (!isLeaf) {
        currentLevel = node.children!;
      }
    }
  }

  return root;
};

const TemplateDraftTree: React.FC<DraftTreeProps> = ({ 
  onDraftSelect, 
  disabled = false, 
  setActiveMode,
  source,
  templates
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
  const [loading, setLoading] = useState<boolean>(true);
  const [filteredTemplates, setFilteredTemplates] = useState<Record<string,any>[]>([]);
  const modelDraftTreeData = useSelector((state: RootState) => state.treeData.modelDraftsTree);
  const productDraftTreeData = useSelector((state: RootState) => state.treeData.productDraftsTree);
  
  const draftsToProcess = source === 'fromCreateProductPage'
    ? assetDrafts 
    : modelDrafts;
  console.log("draftsToProcess ",draftsToProcess)
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        let data = [];
        const companyIfricId = await getCompanyIfricId();
        if(source === 'fromCreateProductPage') {
          data = await getAssetDraftTypes(companyIfricId);
        } else {
          data = await getModelDraftTypes(companyIfricId);
        }
        
        const allTemplates = await getAllTemplatesByLeafType(data); 
        setFilteredTemplates(allTemplates?.data ?? []);
      } catch (error) {
        console.error("Error fetching templates:", error);
      }
    };

    if (draftsToProcess?.length && !filteredTemplates.length) {
      fetchTemplates();
    }
  }, [draftsToProcess, templates]);

  useEffect(() => {
    console.log("is it hitting every time")
    if (source === 'fromCreateProductPage') {
      if(!assetDrafts.length) {
        dispatch(fetchDrafts({ toast: null }));
      }
    } else {
      if(!modelDrafts.length) {
        dispatch(fetchModelDrafts({ toast: null }));
      }
    }
  }, [dispatch, source]);

  useEffect(() => {
    if (treeData.length) return;
    if(source === 'fromCreateProductPage' && productDraftTreeData.length > 0) {
      setTreeData(productDraftTreeData);
      setLoading(false);
      setOriginalTreeData(productDraftTreeData);
    } else if(source === "fromProductModelPage" && modelDraftTreeData.length > 0) {
      setTreeData(modelDraftTreeData);
      setLoading(false);
      setOriginalTreeData(modelDraftTreeData);
    } else if(filteredTemplates.length && draftsToProcess.length) {
      const finalTree = buildTreeFromPathsForDrafts(filteredTemplates, draftsToProcess);
      setTreeData(finalTree);
      setLoading(false);
      setOriginalTreeData(finalTree);
      if(source === 'fromCreateProductPage') {
        dispatch(updateProductDraftTree(finalTree));
      } else {
        dispatch(updateModelDraftTree(finalTree));
      }
    } else {
      setLoading(false);
    }
  }, [draftsToProcess, t, filteredTemplates]);

  useEffect(() => {
    filterAndHighlightTreeDataDraft(
      searchTerm,
      originalTreeData,
      () => originalTreeData,
      setTreeData,
      setExpandedKeys
    );
  }, [searchTerm, originalTreeData]);

  useEffect(() => {
    if (!treeData?.length) return;
    const expandKeys: Record<string, boolean> = {};
    const queue = [...treeData]; 
    while (queue.length) {
      const node: any = queue.shift();
      if (!node || !node.key) continue;

      expandKeys[node.key] = true;
      if (Array.isArray(node.children)) {
        for (const child of node.children) {
          if (typeof child === "object" && child !== null) {
            queue.push(child);
          }
        }
      } else if (typeof node.children === "object" && node.children !== null) {
        queue.push(node.children);
      }
    }
    setExpandedKeys(expandKeys);
  }, [treeData])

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
          {source === 'fromCreateProductPage' ? t("asset:productDraft") : t("asset:productModelDraft")}
          <span className="global-required-asterisk">*</span>
          <img
            src="/render-form/information-circle.svg"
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
          className={`dropdown-input text-overflow-hidden ${disabled ? 'disabled' : ''}`}
          onClick={handleClick}
        >
          <span>{selectedLabel || (source === 'fromCreateProductPage' ? t("asset:selectProductDraft") : t("asset:selectDraft"))}</span>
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
        {loading ? (
          <div className="loader-position"> <LoadingCircle /></div>) : (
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
              overlayPanelRef.current?.hide();
            }
          }}
          expandedKeys={expandedKeys}
          onToggle={(e) => setExpandedKeys(e.value)}
          className="templates-tree-container"
        />
        )}
      </OverlayPanel>
    </div>
  );
};

export default TemplateDraftTree;