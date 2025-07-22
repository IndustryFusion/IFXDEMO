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

import React, { useState, useEffect, ReactNode, useCallback, useRef } from "react";
import { Tree, TreeProps } from "primereact/tree";
import { InputText } from "primereact/inputtext";
import "@/styles/model-object.css";
import { filterAndHighlightTreeData } from "@/utility/tree-structure-template-modelObject";
import { formatString } from "@/utility/products-table";
import { useRouter } from "next/router";
import { Tooltip } from "primereact/tooltip";
import LoadingCircle from "../loading-circle";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useTranslation } from "next-i18next";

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
}

interface TreeNodeWithHighlight {
  key?: string;
  className?: string;
}

const TemplateSidebar: React.FC<TemplateSidebarProps> = ({
  templates,
  modelObjects,
  onNodeSelect,
  templateName,
  disableTemplateSelection
}) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [treeData, setTreeData] = useState<TreeNodeWithHighlight[]>();
  const [expandedKeys, setExpandedKeys] = useState<{ [key: string]: boolean }>(
    {}
  );
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const router = useRouter();
  const currentPath = router.pathname;
  const { status } = useSelector((state: RootState) => state.templates);
  const isLoading = status === 'loading';
  const { t } = useTranslation(["overview"]);
  const transformModelObjects = (
    templateType: string,
    nodes: any[],
    templateData: any
  ): TreeNode[] => {
    return nodes
      .filter((node) => node.type === templateType)
      .map((node) => ({
        key: node._id,
        label: node.properties?.product_name || node?.product_name || "Unnamed Model Object",
        data: { type: "modelObject", ...node, templateData },
        icon: "pi pi-file",
        selectable: true,
      }));
  };
  
  const createIFXReadyAndTemplateNameLabel = (template: any) => {
    const parsedData = template.parsedData || template;
    const labelText = (parsedData.title || template.title || "Unnamed Template").replace("template", "").trim();
    const formattedLabelText = labelText.replace(/\b\w/g, (char:string) => char.toUpperCase());
    
    //  if template has ifx_ready property and its default value is "true"
    const isIFXReady = parsedData.properties?.ifx_ready?.default === "true" || parsedData.properties?.ifx_ready?.default === true ;
    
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
            <Tooltip target=".type-badge-template"  />
          </>
        )}
      </div>
    );
  }

  const buildTreeFromPaths = (templates: any[]): TreeNode[] => {
    const root: TreeNode[] = [];

    for (const template of templates) {
      const parsedData = template;
      const path = template.fullPath?.split(" > ");
      const isCreateMode = currentPath.includes("model-object/pdt-model");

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
            selectable: isLeaf && isCreateMode,
          };

          // 🧠 Add model object children only at leaf level
          if (isLeaf && !isCreateMode) {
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

  const createTreeData = useCallback((): TreeNode[] => {
    const res = buildTreeFromPaths(templates);
    return res;
  }, [templates, currentPath]);

  useEffect(() => {
    const initialTreeData = createTreeData();
    setTreeData(initialTreeData);
  }, [createTreeData, templateName]);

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

  useEffect(() => {
    filterAndHighlightTreeData(searchTerm, treeData, createTreeData, setTreeData, setExpandedKeys);
  }, [searchTerm]);

  const handleSelect: TreeProps["onSelect"] = (event: any) => {
    const node = event.node;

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
      {isLoading && (!treeData || treeData?.length == 0) ? (
        <div className="loader-position"> <LoadingCircle /></div>) : (
        <Tree
          value={treeData}
          selectionMode="single"
          selectionKeys={selectedKey}
          onSelectionChange={(e) => setSelectedKey(e.value)}
          onSelect={handleSelect}
          expandedKeys={expandedKeys}
          onToggle={(e) => setExpandedKeys(e.value)}
          className="templates-tree-container overflow-auto"
          nodeTemplate={(node, options) => (
            <div
              className="flex align-items-center cursor-pointer w-full"
              onClick={(e) => {
                const target = e.target as HTMLElement;

                // Expand/collapse if node has children and click is not on arrow
                if (!target.closest(".p-tree-toggler") && node.children?.length) {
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
