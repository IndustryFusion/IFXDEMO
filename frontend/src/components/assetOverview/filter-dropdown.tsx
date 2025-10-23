import { useTranslation } from "next-i18next";
import Image from "next/image";
import { OverlayPanel } from "primereact/overlaypanel";
import { Tree, TreeCheckboxSelectionKeys } from "primereact/tree";
import { useEffect, useMemo, useRef, useState } from "react";
import "../../styles/filter-tree-dropdown.css";

type FilterProp = Record<string, Record<string, boolean>>;

const FilterDropdown: React.FC<any> = ({
  filterProp,
  setFilterProp,
  tableData,
  activeTab,
  expandedKeysByTab,
  setExpandedKeysByTab
}) => {

  const { t } = useTranslation(["overview"]);
  const tabNames = ["Assets", "Draft", "Archive"];
  const activeTabIndex = tabNames.indexOf(activeTab);
  const opRef = useRef<OverlayPanel>(null);
  const [selectionKeys, setSelectionKeys] = useState<TreeCheckboxSelectionKeys>({});
  const activeFilterCount = Object.values(filterProp as FilterProp).reduce(
    (total, obj) => total + Object.values(obj).filter((v) => v === true).length,
    0);

  const assetTypes = Array.from(
    new Set<string>(tableData.map((asset) => asset.type))
  ).map((item) => item?.split("/").pop() as string);

  const assetLabels = [
    { label: "PDT", value: "PDT" },
    { label: "DPP", value: "DPP" },
    { label: "PDT & DPP", value: "BOTH" }
  ]

  let brandName: string[] = activeTab !== "Draft" ? Array.from(
    new Set<string>(
      tableData.map(
        (asset) => asset['brand'] ?? ""
      ).filter((brand) => brand && brand !== "NULL")
    )
  ) : Array.from(
    new Set<string>(
      tableData.map(
        (asset) => asset?.properties?.['brand'] ?? ""
      ).filter((brand) => brand && brand !== "NULL")
    )
  ),
    assetCert: Record<string, any>[] = [
      { label: t("overview:certified"), type: "true" }, { label: t("overview:uncertified"), type: "false" }];

  useEffect(() => {
    const newSelectionKeys: TreeCheckboxSelectionKeys = {};
    Object.keys(filterProp).forEach((groupKey) => {
      Object.keys(filterProp[groupKey]).forEach((typeKey) => {
        if (filterProp[groupKey][typeKey]) {
          newSelectionKeys[`${groupKey}_${typeKey}`] = { checked: true };
        }
      });
    });
    setSelectionKeys(newSelectionKeys);
  }, [filterProp]);

  const formatOptionLabel = (label: string | null | undefined) => {
    if (!label) return "";
    return label
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/^./, (str) => str.toUpperCase());
  };


  const formatFlagLabel = (option: any) => {
    if (!option) return "";
    return (<div className="flex align-items-stretch gap-2">
      {option.label.split("&").map((opt: string) => (
        <span key={opt.trim()} className={opt.trim() === "PDT" ? "ifx-pdt-flag" : "ifx-dpp-flag"}><span className="flag-text">{opt.trim()}</span>
        </span>
      ))}
    </div>)
  }

  const uniqueArray = <T,>(arr: T[]): T[] => Array.from(new Set(arr));
  const treeNodes = useMemo(() => {
    const nodes: any[] = [];
    if (activeTab !== "Draft") {
      nodes.push({
        key: "label",
        label: "Labels",
        selectable: false,
        checkbox: false,
        children: uniqueArray(
          assetLabels.map((label) => ({
            key: `label_${label.value}`,
            label: formatFlagLabel(label),
            selectable: true,
            filterCategory: "label"
          }))
        ),
      });
    }
    nodes.push(
      {
        key: "type",
        label: t("overview:assetType"),
        selectable: false,
        checkbox: false,
        children: uniqueArray(
          assetTypes.map((type) => ({
            key: `type_${type}`,
            label: formatOptionLabel(type),
            selectable: true,
            filterCategory: "type"
          }))
        ),
      },
      {
        key: "brand",
        label: t("overview:brand"),
        selectable: false,
        checkbox: false,
        children: uniqueArray(
          brandName.map((brand) => ({
            key: `brand_${brand}`,
            label: brand,
            selectable: true,
            filterCategory: "brand"
          }))
        ),
      });

    if (activeTab !== "Draft") {
      nodes.push({
        key: "asset_cert_valid",
        label: t("overview:certificate"),
        selectable: false,
        checkbox: false,
        children: uniqueArray(
          assetCert.map((cert) => ({
            key: `asset_cert_valid_${cert.type}`,
            label: cert.label,
            selectable: true,
            filterCategory: "asset_cert_valid"
          }))
        ),
      });
    }
    return nodes;
  }, [activeTab, assetLabels, assetTypes, brandName]);

  const nodeCategoryMap = useMemo(() => {
    const map: Record<string, string> = {};
    treeNodes.forEach((group) => {
      group.children?.forEach((child) => {
        map[child.key] = child.filterCategory || group.key;
      });
    });
    return map;
  }, [treeNodes]);

  const handleChange = (e: { value: TreeCheckboxSelectionKeys }) => {
    setSelectionKeys(e.value);
    const newFilterProp: Record<string, any> = {};

    Object.keys(e.value).forEach((nodeKey) => {
      if (e.value[nodeKey]?.checked) {
        const childVal = nodeKey.split("_").pop();
        const parentKey = nodeCategoryMap[nodeKey];
        if (!parentKey || !childVal) return;
        if (!newFilterProp[parentKey]) newFilterProp[parentKey] = {};
        newFilterProp[parentKey][childVal] = true;
      }
    });

    setFilterProp(newFilterProp);
  };

  const handleExpandedChange = (tab: string, newExpanded: { [key: string]: boolean }) => {
    setExpandedKeysByTab((prev) => ({
      ...prev,
      [tab]: newExpanded,
    }));
  };

  const onToggle = (e: any) => {
    handleExpandedChange(activeTab, e.value)
  };

  const handleResetFilters = () => {
    setFilterProp({});
    opRef.current?.hide()
  }

  return (
    <div className={`global-button is-grey dropdown table_filter_dropdown ${activeFilterCount > 0 ? 'has_filters' : ''}`}>
      <button
        type="button"
        className="tree_filter_dropdown_trigger"
        onClick={(e) => opRef.current?.toggle(e)}
      >
        <Image width={14} height={14} src="/filter_icon.svg" alt="group-icon" className="table_filter_icon" />
        <div>Filter</div>
      </button>
      <OverlayPanel ref={opRef} className="tree_filter_dropdown_panel">
        <Tree
          value={treeNodes}
          selectionMode="checkbox"
          selectionKeys={selectionKeys}
          className="filter_dropdown_tree"
          onSelectionChange={handleChange}
          onToggle={onToggle}
          expandedKeys={expandedKeysByTab[activeTab] || {}}
          activeTab={activeTab}
        />
      </OverlayPanel>
      <div className="has_filters_count">
        {activeFilterCount}
      </div>
      <button type="button" className="table_reset_filters_button" onClick={() => handleResetFilters()}>
        <Image width={10} height={10} src="/filter_reset_icon.svg" alt="group-icon" className="table_filter_close_icon" />
      </button>
    </div>
  )
}

export default FilterDropdown;