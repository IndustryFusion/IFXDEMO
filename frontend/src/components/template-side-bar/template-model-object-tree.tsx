//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//   http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import React, { useState, useEffect, ReactNode, useCallback, useRef, useMemo } from "react";
import { Tree, TreeProps } from "primereact/tree";
import { InputText } from "primereact/inputtext";

import "@/styles/model-object.css";
import { filterAndHighlightTreeData } from "@/utility/tree-structure-template-modelObject";
import { formatString } from "@/utility/products-table";
import { useRouter } from "next/router";
import { Tooltip } from "primereact/tooltip";
import LoadingCircle from "../loading-circle";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useTranslation } from "next-i18next";
import debounce from 'lodash.debounce';
import { filterMongoTemplate, getChildrenTemplates } from "@/utility/templates";
import { getAllTemplatesByLeafType } from "@/utility/templates";
import { updateProductCreateTree } from '@/redux/treeData/treeDataSlice';
import { getModelObjectTypes } from "@/utility/asset-series";
import { getCompanyIfricId } from "@/utility/asset";

interface TreeNode {
  key?: string;
  label?: string | ReactNode;
  data?: any;
  icon?: string;
  children?: TreeNode[];
  style?: object;
  className?: string;
  selectable?: boolean;
  leaf?: boolean;
  type?: string; // Added to support "template" or "folder"
}

interface TemplateSidebarProps {
  templates: any[];
  templateName: string;
  modelObjects: any[];
  onNodeSelect: (
    nodeType: "template" | "modelObject",
    data: any,
    templateData?: any
  ) => void;
  disableTemplateSelection?: boolean;
  source?: string
}

interface TreeNodeWithHighlight {
  key?: string;
  className?: string;
}

export const transformModelObjects = (
  templateType: string,
  nodes: any[],
  templateData: any
): TreeNode[] => {
  const normalize = (str: string) => str.trim().toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
  return nodes
    .filter((node) => normalize(node.type) === normalize(templateType))
    .map((node) => ({
      key: node._id,
      label: node.properties?.product_name || node?.product_name || "Unnamed Model Object",
      data: { type: "modelObject", ...node, templateData },
      icon: "pi pi-file",
      selectable: true,
    }));
};

export const buildTreeFromPathsForProduct = (templates: any[], modelObjects: Record<string,any>[]): TreeNode[] => {
  const root: TreeNode[] = [];
  for (const template of templates) {
    const parsedData = template;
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
          data: isLeaf
            ? {
              type: "template",
              ...template,
              parsedData,
            }
            : undefined,
          type: isLeaf ? "template" : "folder",
          selectable: false,
        };

        // 🧠 Add model object children only at leaf level
        if (isLeaf) {
          node.children = transformModelObjects(
            template.id,
            modelObjects,
            parsedData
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

const TemplateSidebar: React.FC<TemplateSidebarProps> = ({
  templates,
  modelObjects,
  onNodeSelect,
  templateName,
  disableTemplateSelection,
  source
}) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [treeData, setTreeData] = useState<TreeNodeWithHighlight[]>([]);
  const [dupTreeData, setDupTreeData] = useState<TreeNodeWithHighlight[]>([]);
  const [expandedKeys, setExpandedKeys] = useState<{ [key: string]: boolean }>(
    {}
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const router = useRouter();
  const currentPath = router.pathname;
  const { status } = useSelector((state: RootState) => state.templates);
  const isLoading = status === 'loading';
  const { t } = useTranslation(["overview"]);
  const didSelectInitial = useRef(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [expandLoading, setExpandLoading] = useState<boolean>(false);
  const [filteredTemplates, setFilteredTemplates] = useState<Record<string,any>[]>([]);
  const productCreateTreeData = useSelector((state: RootState) => state.treeData.productCreateTree);
  const dispatch = useDispatch();

  const createIFXReadyAndTemplateNameLabel = (template: any) => {
    const parsedData = template.parsedData || template;
    const labelText = (parsedData.title || template.title || "Unnamed Template").replace("template", "").trim();
    const formattedLabelText = labelText.replace(/\b\w/g, (char: string) => char.toUpperCase());

    //  if template has ifx_ready property and its default value is "true"
    const isIFXReady = parsedData.properties?.ifx_ready?.default === "true";

    return (
      <div className="flex items-center gap-2 template-name-text">
        <span>{formattedLabelText}</span>
        {isIFXReady && (
          <>
            <span
              className="type-badge-template "
              data-pr-tooltip={t("overview:ready_text")}
              data-pr-position="right"
            >
              PDT
            </span>
            <Tooltip target=".type-badge-template" />
          </>
        )}
      </div>
    );
  }


  // const createTreeData = useCallback((): TreeNode[] => {
  //   return templates.map((template) => {
  //     const parsedData = template;
  //     const children = transformModelObjects(
  //       parsedData.id,
  //       modelObjects,
  //       parsedData
  //     );
  //     return {
  //       key: template.id,
  //       label: createIFXReadyAndTemplateNameLabel(template),
  //       data: { type: "template", ...template, parsedData },
  //       type: "template",
  //       selectable: currentPath.includes('model-object/create') ? true : false,
  //       children,
  //     };
  //   });
  // }, [templates, modelObjects, currentPath]);

  const buildTreeFromPaths = (templates: any[]): TreeNode[] => {
    const root: TreeNode[] = [];

    for (const template of templates) {
      const path = template.fullPath?.split(" > ");

      if (!path?.length) continue;

      let currentLevel = root;
      let fullPathSoFar = "";

      const label = path[0];
      fullPathSoFar = fullPathSoFar ? `${fullPathSoFar} > ${label}` : label;

      let node = currentLevel.find((n) => n.label === label);

      if (label === "Industrial") {
        node = {
          key: label + "-" + Math.random(),
          label,
          data: { type: "folder", path: fullPathSoFar },
          type: "folder",
          selectable: false,
          children: null,
          leaf: false,
        };
        currentLevel.push(node);
      }
    }

    return root;
  };

  const buildFullSubtree = (node: TreeNode, templates: Record<string,any>[]): TreeNode => {
    const isCreateMode = currentPath.includes("model-object/pdt-model");
    if (node.type === "folder") {
      const matchingTemplates = templates.filter((tpl) =>
        tpl.fullPath?.startsWith(node.data.path + " >")
      );

      const currentLevel = node.data.path.split(" > ").length;

      const childPaths = Array.from(
        new Set(
          matchingTemplates.map(
            (tpl) => tpl.fullPath?.split(" > ")[currentLevel]
          )
        )
      ).filter(Boolean);

      const children: TreeNode[] = [];

      for (const child of childPaths) {
        const fullPath = `${node.data.path} > ${child}`;
        const isLeaf = matchingTemplates.some((tpl) => tpl.fullPath === fullPath);
        const matchingTpl = matchingTemplates.find((tpl) => tpl.fullPath === fullPath);

        const childNode: TreeNode = {
          key: isLeaf ? matchingTpl?.id : child + "-" + Math.random(),
          label: child,
          data: isLeaf
            ? {
                type: "template",
                ...matchingTpl,
                parsedData: matchingTpl,
              }
            : {
                type: "folder",
                path: fullPath,
              },
          type: isLeaf ? "template" : "folder",
          selectable: isLeaf && isCreateMode,
          children: isLeaf && isCreateMode ? [] : null,
          leaf: isLeaf && isCreateMode,
        };

        // Recursively build children
        if (!isLeaf) {
          childNode.children = buildFullSubtree(childNode, templates).children;
        } else if (!isCreateMode) {
          childNode.children = transformModelObjects(
            matchingTpl?.id,
            modelObjects,
            matchingTpl
          );
        }

        children.push(childNode);
      }

      return { ...node, children };
    }

    // Handle leaf node (template)
    if (node.type === "template" && !isCreateMode) {
      return {
        ...node,
        children: transformModelObjects(
          node.data?.id,
          modelObjects,
          node.data?.parsedData
        ),
      };
    }

    return node;
  };

  const handleExpand = async (event: any) => {
    let node = event.node;

    // Already expanded
    if (node.children && node.children.length > 0) {
      handleExpandKeys(node);
      return;
    };

    setExpandLoading(true);

    const response = await getChildrenTemplates(node.label);
    if(response?.data) {
      templates = [...templates, ...response.data]
    }
    const updateTreeWithExpandedNode = (nodes: TreeNode[]): TreeNode[] => {
      return nodes.map((n) => {
        if (n.key === node.key) {
          node = buildFullSubtree(n, templates);
          return node;
        }
        if (n.children) {
          return { ...n, children: updateTreeWithExpandedNode(n.children) };
        }
        return n;
      });
    };
    
    const data = updateTreeWithExpandedNode([...treeData]);
    setTreeData(data);
    handleExpandKeys(node)
    setExpandLoading(false);
  };

  const handleSearchExpand = async (node: TreeNode, searchedTreeData: TreeNode[], templates: Record<string,any>[]) => {
    // Already expanded
    if (node.children && node.children.length > 0) return;

    setLoading(true);

    const updateTreeWithExpandedNode = (nodes: TreeNode[]): TreeNode[] => {
      return nodes.map((n) => {
        if (n.key === node.key) {
          node = buildFullSubtree(n, templates);
          return node;
        }
        if (n.children) {
          return { ...n, children: updateTreeWithExpandedNode(n.children) };
        }
        return n;
      });
    };
    
    const data = updateTreeWithExpandedNode([...searchedTreeData]);
    setTreeData(data);
    setLoading(false);
    return node;
  };
  
  const createTreeData = useCallback((): TreeNode[] => {
    console.log("source ",source)
    console.log("filteredTemplates ",filteredTemplates)
    if(source !== "fromProductModelPage") {
      if(productCreateTreeData.length) {
        setLoading(false);
        return productCreateTreeData;
      } else if(filteredTemplates.length > 0) {
        const res = buildTreeFromPathsForProduct(filteredTemplates, modelObjects);
        console.log("res ",res);
        dispatch(updateProductCreateTree(res));
        setLoading(false);
        return res;
      } else {
        return [];
      }
    } else {
      const res = buildTreeFromPaths(templates);
      setLoading(false);
      return res;
    }
  }, [templates, currentPath, filteredTemplates]);

  useEffect(() => {
    if(treeData.length === 0) {
      const initialTreeData = createTreeData();
      setTreeData(initialTreeData);
      setDupTreeData(initialTreeData);
    }
  }, [createTreeData, templateName]);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        setLoading(true);
        const companyIfricId = await getCompanyIfricId();
        const uniqueModelObjectTypes = await getModelObjectTypes(companyIfricId);
        const allTemplates = await getAllTemplatesByLeafType(uniqueModelObjectTypes);
        setFilteredTemplates(allTemplates?.data ?? []);
      } catch (error) {
        console.error("Error fetching templates:", error);
      }
    };

    if (modelObjects?.length && !filteredTemplates.length && source !== "fromProductModelPage") {
      fetchTemplates();
    }
  }, [modelObjects]);

  useEffect(() => {
    if (!treeData?.length || source === "fromProductModelPage") return;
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

  const handleExpandKeys = (selectedNode: Record<string, any>) => {
    const expandKeys: Record<string, boolean> = {};
    let queue = [selectedNode]; 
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
  }

  const debouncedSearch = useCallback(
    debounce(async (query) => {
      const response = await filterMongoTemplate(encodeURIComponent(query));
      let res = buildTreeFromPaths(response?.data);
      setTreeData(res); 
      for (let i = 0; i < res.length; i++) {
        res[i] = await handleSearchExpand(res[i], res, [...templates, ...response?.data]);
      }
      
      await filterAndHighlightTreeData(query, res, createTreeData, setTreeData, setExpandedKeys);
  }, 500), []);

  useEffect(() => {
    if(searchTerm.length) {
      if(source !== "fromProductModelPage") {
        filterAndHighlightTreeData(searchTerm, treeData, createTreeData, setTreeData, setExpandedKeys);
      } else {
        debouncedSearch(searchTerm);
      }
    } else if(dupTreeData && dupTreeData.length){
      setTreeData(dupTreeData);
      setExpandedKeys({});
    }
  }, [searchTerm]);

  const handleSelect: TreeProps["onSelect"] = (event: any) => {
    const node = event.node;
    console.log("node ",node)
    console.log("disableTemplateSelection ",disableTemplateSelection)
    if (node) {
      if (disableTemplateSelection) {
        return;
      }
      if (node.type === "template") {
        onNodeSelect("template", node.data);
      } else {
        onNodeSelect("modelObject", node.data, node.data.templateData);
      }
    }
  };

  return (
    <div className="template-sidebar-model-object ">
      <div className="product_models_search_input">
        <div className="search-box">
          <InputText
            placeholder={t("overview:search_template")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full template-search"
          />
          <i className="pi pi-search search-icon" />
        </div>
      </div>
      {loading && treeData.length == 0 ? (
        <div className="loader-position"> <LoadingCircle /></div>) : (
        <Tree
          value={treeData}
          selectionMode="single"
          selectionKeys={selectedKey}
          onSelectionChange={(e) => setSelectedKey(e.value)}
          onSelect={handleSelect}
          expandedKeys={expandedKeys}
          onToggle={(e) => setExpandedKeys(e.value)}
          onExpand={handleExpand}
          className="templates-tree-container overflow-auto"
          loading={expandLoading}
          nodeTemplate={(node, options) => (
            <div
              className="flex align-items-center cursor-pointer w-full"
              onClick={(e) => {
                const target = e.target as HTMLElement;
                // Expand/collapse if node has children and click is not on arrow
                if (!target.closest(".p-tree-toggler") && (node.children && node.children === null)) {
                  options.onTogglerClick?.(e);
                }

                // Select the node
                (options as any).onClick?.(e);
              }}
            >
              {(options as any).togglerElement}
              <span className="ml-2">{node.label}</span>
            </div>
          )}
        />
      )}
    </div>
  );
};

export default TemplateSidebar;
