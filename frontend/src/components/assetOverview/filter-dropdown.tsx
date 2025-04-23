import { useTranslation } from "next-i18next";
import { Dropdown } from "primereact/dropdown";

const FilterDropdown: React.FC<any> = ({
  filterProp,
  setFilterProp,
  tableData,
  activeTab
}) => {

  const { t } = useTranslation(["overview"]);
  const tabNames = ["Assets", "Draft", "Archive"];
  const activeTabIndex = tabNames.indexOf(activeTab);

  const assetTypes = Array.from(
    new Set<string>(tableData.map((asset) => asset.type))
  ).map((item) => item?.split("/").pop() as string);

  let brandName: string[] = [],
    assetCert: Record<string, any>[] = [
      { label: t("overview:certified"), type: "true" }, { label: t("overview:uncertified"), type: "false" }];
  let brandData: Record<string, string[]> = {
        "eclass:brand": []
      };
   

  if (activeTab === "Assets") {
    brandName = Array.from(
      new Set<string>(
        tableData.map(
          (asset) => asset['eclass:brand'] ?? ""
        ).filter((brand) => brand && brand !== "NULL")
      )
    );
  } else if(activeTab === "Draft") {
    brandName  = Array.from(
      new Set<string>(
        tableData.map(
          (asset) => asset?.properties?.['eclass:brand'] ?? ""
        ).filter((brand) => brand && brand !== "NULL")
      )
    );
  }else if(activeTab === "Archive"){
    brandData["eclass:brand"] = Array.from(
      new Set<string>(
        tableData.map(
          (asset) => asset["eclass:brand"] ?? ""
        ).filter((brand) => brand && brand !== "NULL")
      )
    );
  }


  const assetFilterOptions = [
    {
      category: t("overview:assetType"),
      key: "type",
      options: assetTypes.map((type) => ({ label: type, type, key: "type" })),
    },
    {
      category: t("overview:brand"),
      key: "eclass:brand",
      options: brandName.map((brand) => ({
        label: brand,
        type: brand,
        key: "eclass:brand"
      })),
    },
    {
      category: t("overview:certificate"),
      key: "asset_cert_valid",
      options: assetCert.map((cert) => ({
        label: cert.label,
        type: cert.type,
        key: "asset_cert_valid",
      })),
    },
  ];

  const draftFilterOptions = [
    {
      category: t("overview:assetType"),
      key: "type",
      options: assetTypes.map((type) => ({ label: type, type, key: "type" })),
    },
    {
      category: t("overview:brand"),
      key: "eclass:brand",
      options: brandName.map((brand) => ({
        label: brand,
        type: brand,
        key: "eclass:brand"
      })),
    }]

 const archiveFilterOptions = [
      {
        category: t("overview:assetType"),
        key: "type",
        options: assetTypes.map((type) => ({ label: type, type, key: "type" })),
      },
      {
        category: t("overview:brand"),
        key: "eclass:brand",
        options: brandData["eclass:brand"].map((brand) => ({
          label: brand,
          type: brand,
          key: "eclass:brand"
        })),
      }]

  
  const tabFilterOptions = [assetFilterOptions, draftFilterOptions, archiveFilterOptions];

   
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    filterKey: string
  ) => {
    const { value, checked } = e.target;
    setFilterProp((prevFilters) => ({
      ...prevFilters,
      [filterKey]: { ...prevFilters[filterKey], [value]: checked },
    }));
  };

  // const CustomOption: React.FC<{
  //   option: {
  //     category: string;
  //     key: string;
  //     options: { label: string; type: string }[];
  //   };
  // }> = ({ option }) => {
  //   return (
  //     <div>
  //       <h4 className="filter-header">{option.category}</h4>
  //       <ul style={{ listStyleType: "none", padding: 0 }}>
  //         {option.options.map((opt, index) => (
  //           <li key={index}>
  //             <input
  //               type="checkbox"
  //               value={opt.type}
  //               onChange={(e) => handleChange(e, option.key)}
  //               checked={
  //                 filterProp[option.key] &&
  //                 filterProp[option.key][opt.type] === true
  //               }
  //             />
  //             <label htmlFor={opt.type} style={{ marginLeft: "0.5em" }}>
  //               {opt.label}
  //             </label>
  //           </li>
  //         ))}
  //       </ul>
  //     </div>
  //   );
  // };

  const formatOptionLabel = (label: string | null | undefined) => {
    if (!label) return "";
    return label
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/^./, (str) => str.toUpperCase());
  };

  const groupTemplate = (category: any) => {
    return (
      <div className="filter_dropdown_group_title">{category.category}</div>
    )
  }

  const groupedOptionTemplate = (option: any) => {
    return (
      <>
        <label style={{ marginLeft: "0.5em" }} className="filter_dropdown_item">
          <input
            type="checkbox"
            value={option.type}
            onChange={(e) => handleChange(e, option.key)}
            onMouseDown={(e) => e.stopPropagation()}
            checked={
              filterProp[option.key] &&
              filterProp[option.key][option.type] === true
            }
          />
          {formatOptionLabel(option.label)}</label>
      </>
    )
  }

  return (
    <div className="dropdown-container">
      <Dropdown
        value={null}
        options={tabFilterOptions[activeTabIndex] || assetFilterOptions}
        optionLabel="category"
        placeholder="Filter"
        itemTemplate={(option) => groupedOptionTemplate(option)}
        panelClassName="global_dropdown_panel"
        optionGroupLabel="category"
        optionGroupTemplate={(option) => groupTemplate(option)}
        optionGroupChildren="options"
      />
    </div>
  )
}

export default FilterDropdown;