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

import React, { useState, useEffect } from "react";
import { Tree, TreeProps } from "primereact/tree";
import { InputText } from "primereact/inputtext";
import "../../styles/template-model-object-sidebar.css";
import { filterAndHighlightTreeData } from "@/utility/tree-structure-template-modelObject";

interface TreeNode {
  key?: string;
  label?: string;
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
}

interface TreeNodeWithHighlight {
  key?: string;
  className?: string;
}

const TemplateSidebar: React.FC<TemplateSidebarProps> = ({
  templates,
  modelObjects,
  onNodeSelect,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [treeData, setTreeData] = useState<TreeNodeWithHighlight[]>();
  const [expandedKeys, setExpandedKeys] = useState<{ [key: string]: boolean }>(
    {}
  );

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
        label: (parsedData.title || template.title || "Unnamed Template").replace("template", "").trim(),
        data: { type: "template", ...template, parsedData },
        type: "template",
        children,
      };
    });

  useEffect(() => {
    const initialTreeData = createTreeData();
    setTreeData(initialTreeData);
  }, [templates, modelObjects]);

  useEffect(() => {
    filterAndHighlightTreeData(searchTerm, treeData, createTreeData, setTreeData, setExpandedKeys);
  }, [searchTerm]);

  const handleSelect: TreeProps["onSelect"] = (event:any) => {
    const node = event.node;
    if (node) {
      if (node.type === "template") {
        onNodeSelect("template", node.data);
      } else {
        onNodeSelect("modelObject", node.data, node.data.templateData);
      }
    }
  };

  return (
    <div className="template-sidebar w-full">
      <div className="p-input-icon-right mb-3 w-full">
        <InputText
          placeholder="Search templates/model objects..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full template-search"
        />
        <i className="pi pi-search search-icon" />
      </div>
      <Tree
        value={treeData}
        selectionMode="single"
        onSelect={handleSelect}
        expandedKeys={expandedKeys}
        onToggle={(e) => setExpandedKeys(e.value)}
        className="templates-tree-container"
      />
    </div>
  );
};

export default TemplateSidebar;
