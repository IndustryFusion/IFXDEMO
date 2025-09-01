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

import { TreeNode } from 'primereact/treenode';
interface TreeNodeWithHighlight extends Omit<TreeNode, 'key' | 'icon'> {
  key: string;
  icon?: string; 
  className?: string;
}

interface ModelObject {
  _id?: string;
  id?: string;
  properties?: {
    product_name?: string;
  };
  product_name?: string;
  type: string;
}

interface Template {
  id: string;
  parsedData?: any;
  title?: string;
}

export const transformModelObjects = (
  templateType: string,
  modelObjects: ModelObject[],
  templateData: any
): TreeNodeWithHighlight[] => {
  return modelObjects
    .filter((node) => node.type === templateType)
    .map((node) => ({
      key: (node._id || node.id) as string,
      label: node.properties?.product_name || node.product_name || "Unnamed Model Object",
      data: { ...node, type: "modelObject", templateData },
      icon: "pi pi-file",
      selectable: true,
    }));
};

export const createTreeData = (templates: Template[], modelObjects: ModelObject[]): TreeNodeWithHighlight[] =>
  templates.map((template) => {
    const parsedData = template.parsedData || template;

    const children = transformModelObjects(template.id, modelObjects, parsedData);

    return {
      key: template.id,
      label: (template.title || "Unnamed Template").replace("template", "").trim(),
      data: { ...template, type: "template", parsedData },
      children,
    };
  });

function filterNode(node: TreeNodeWithHighlight, term: string, expandedKeys: Record<string, boolean>): TreeNodeWithHighlight | null {
  const label = node.label ? String(node.label).toLowerCase() : "";
  const nodeMatches = label.includes(term);

  let matchingChildren: TreeNodeWithHighlight[] = [];

  if (Array.isArray(node.children)) {
    matchingChildren = node.children
      .map((child) => filterNode(child, term, expandedKeys))
      .filter((child) => child !== null) as TreeNodeWithHighlight[];
  }

  if (nodeMatches || matchingChildren.length > 0) {
    expandedKeys[node.key as string] = true;
    return {
      ...node,
      className: nodeMatches ? "highlighted-node" : undefined,
      children: matchingChildren.length > 0 ? matchingChildren : undefined,
    };
  }

  return null;
}

export const filterAndHighlightTreeData :any= (
  searchTerm: string,
  treeData: TreeNodeWithHighlight[],
  createTreeData: () => TreeNodeWithHighlight[],
  setTreeData: (data: TreeNodeWithHighlight[]) => void,
  setExpandedKeys: (keys: { [key: string]: boolean }) => void
) => {
  if (searchTerm) {
    const newExpandedKeys: { [key: string]: boolean } = {};
    const lowercasedSearchTerm = searchTerm.toLowerCase();

    const filteredTreeData = treeData
      .map((node) => filterNode(node, lowercasedSearchTerm, newExpandedKeys))
      .filter((node) => node !== null) as TreeNodeWithHighlight[];

    setTreeData(filteredTreeData);
    setExpandedKeys(newExpandedKeys);
  } else {
    setTreeData(createTreeData());
    setExpandedKeys({});
  }
};


export const filterAndHighlightTreeDataDraft :any= (
  searchTerm: string,
  treeData: TreeNodeWithHighlight[],
  createTreeData: () => TreeNodeWithHighlight[],
  setTreeData: (data: TreeNodeWithHighlight[]) => void,
  setExpandedKeys: (keys: { [key: string]: boolean }) => void
) => {
  if (searchTerm) {
    const newExpandedKeys: { [key: string]: boolean } = {};
    const lowercasedSearchTerm = searchTerm.toLowerCase();

    const filteredTreeData = treeData
      .map((node) => filterNode(node, lowercasedSearchTerm, newExpandedKeys))
      .filter((node) => node !== null) as TreeNodeWithHighlight[];

    setTreeData(filteredTreeData);
    setExpandedKeys(newExpandedKeys);
  } else {
    setTreeData(createTreeData());
    setExpandedKeys({});
  }
};