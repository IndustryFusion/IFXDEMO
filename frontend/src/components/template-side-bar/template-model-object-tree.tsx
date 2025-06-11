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

import React, { useState, useEffect, ReactNode } from "react";
import { Tree, TreeProps } from "primereact/tree";
import { InputText } from "primereact/inputtext";
import "../../styles/template-model-object-sidebar.css";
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
  autoExpand?: boolean;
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
  disableTemplateSelection,
  autoExpand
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
    nodes: any[] | undefined,    
    templateData: any
  ): TreeNode[] => {
    if (!Array.isArray(nodes) || nodes.length === 0) return []; 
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


  const createTreeData = (): TreeNode[] =>
    templates.map((template) => {
      const parsedData = template.parsedData || template;
      const children = transformModelObjects(
        parsedData.$id,
        modelObjects,
        parsedData
      );
      return {
        key: template.id,
        label: createIFXReadyAndTemplateNameLabel(template),
        data: { type: "template", ...template, parsedData },
        type: "template",
        selectable: currentPath.includes('model-object/create') ? true : false || currentPath.includes('model-object/pdt-model') ? true : false,
        children,
      };
    });

  useEffect(() => {
    const initialTreeData = createTreeData();
    setTreeData(initialTreeData);
    if(templateName.length > 0) {
      initialTreeData.forEach((value) => {
   
        if(value.children && value.children.length > 0) {
          value.children.forEach(child => {
            if(child.data.product_name == templateName) {
              onNodeSelect("modelObject", child.data, child.data.templateData);
            }   
          });
        }
      })
    }
    if (autoExpand) {
      const exp: Record<string, boolean> = {};
      initialTreeData.forEach(node => {
        if (node.children?.length) exp[node.key!] = true;
      });
      setExpandedKeys(exp);
    }
  }, [templates, modelObjects]);

  useEffect(() => {
    filterAndHighlightTreeData(searchTerm, treeData, createTreeData, setTreeData, setExpandedKeys);
  }, [searchTerm]);

  const handleSelect: TreeProps["onSelect"] = (event:any) => {
    const node = event.node;

    if (node) {
      if (disableTemplateSelection) {
       return; 
      }
      if (node.type === "template") {
        onNodeSelect('template', node.data, node.data.parsedData.properties);
      } else {
        onNodeSelect("modelObject", node.data, node.data.templateData);
      }
    }
  };

  return (
    <div className="template-sidebar-model-object ">
      <div className="product_models_search_input">
        <div className="search-box">
        <span className="p-input-icon-left w-full">
          <InputText
            placeholder={t("overview:search_template")}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full template-search"
          />
          <i className="pi pi-search search-icon" />
        </span>
        </div>
      </div>
      {isLoading ? (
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
          />
        )}
    </div>
  );
};

export default TemplateSidebar;
