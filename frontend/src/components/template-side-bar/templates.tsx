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

interface TreeNode {
  key: string;
  label: string;
  data: any;
  selectable?: boolean;
}

interface TemplateSidebarProps {
  templates: any[];
  onTemplateSelect: (template: any) => void;
}

interface TreeNodeWithHighlight {
  key?: string;
  className?: string;
}

const TemplateSidebar: React.FC<TemplateSidebarProps> = ({
  templates,
  onTemplateSelect,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [treeData, setTreeData] = useState<TreeNodeWithHighlight[]>();

  const createTreeData = (): TreeNode[] =>
    templates.map((template) => {
      const parsedData = template.parsedData || template;
      return {
        key: template.id,
        label: (parsedData.title || template.title || "Unnamed Template").replace("template", "").trim(),
        data: { type: "template", ...template, parsedData },
        selectable: true,
      };
    });

  useEffect(() => {
    const initialTreeData = createTreeData();
    setTreeData(initialTreeData);
  }, [templates]);

  useEffect(() => {
    const filteredData = createTreeData().filter((node) =>
      node.label.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setTreeData(filteredData);
  }, [searchTerm, templates]);

  const handleSelect: TreeProps["onSelect"] = (event:any) => {
    const node = event.node;
    if (node) {
       onTemplateSelect(node.data);
    }
  };

  return (
    <div className="template-sidebar w-full">
      <div className="p-input-icon-right mb-3 w-full">
        <InputText
          placeholder="Search templates"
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
        className="templates-tree-container"
      />
    </div>
  );
};

export default TemplateSidebar;
