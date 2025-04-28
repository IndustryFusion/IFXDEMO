import { Dropdown } from "primereact/dropdown";
import "../../styles/asset-overview.css";
import { useTranslation } from "next-i18next";

type Asset = {
  type: string;
  properties?: {
    asset_manufacturer_name?: string;
  };
  asset_manufacturer_name?: string;
  brand_owner?: string;
  asset_cert_valid?: boolean;
};

type FilterProp = {
  [key: string]: { [key: string]: boolean };
};

type DropdownWithCustomOptionsProps = {
  filterProp: FilterProp;
  setFilterProp: React.Dispatch<React.SetStateAction<FilterProp>>;
  tableData: Asset[];
  activeTab: string;
};

const DropdownWithCustomOptions: React.FC<DropdownWithCustomOptionsProps> = ({
  filterProp,
  setFilterProp,
  tableData,
  activeTab,
}) => {
 
  const { t } = useTranslation(["overview", "placeholder", "series"]);
  let assetTypes:String[] =[];
  let brandOwner: string[] = [];
  let brandData: Record<string, string[]> = {
    "eclass:brand": []
  };
  const tabNames = ["Active", "Draft", "Archive"];
  const activeTabIndex = tabNames.indexOf(activeTab);
  let brandName: string[] = [];

  if (activeTab === "Active") {
    assetTypes = Array.from(
      new Set<string>(
        tableData
          .map((model) => model?.modelObject?.type) // Use optional chaining
          .filter((type): type is string => Boolean(type)) // Remove undefined/null values
      )
    ).map((item) => item?.split("/").pop() as string);
  
    brandName = Array.from(
      new Set<string>(
        tableData
          .map((model ) => model?.modelObject?.properties['eclass:brand'] ?? "")
          .filter((owner) => owner) // Remove empty values
      )
    );
  } else if (activeTab === "Draft") {
    assetTypes = Array.from(
      new Set<string>(
        tableData
          .map((model) => model?.type) // Use optional chaining
          .filter((type): type is string => Boolean(type)) // Remove undefined/null values
      )
    ).map((item) => item?.split("/").pop() as string);
  
    brandName = Array.from(
      new Set<string>(
        tableData
          .map((model ) => model?.properties['eclass:brand']?? "")
          .filter((owner) => owner) // Remove empty values
      )
    );    
  }

  const modelFilterOptions = [
    {
      category: t("overview:assetType"),
      key: "type",
      options: assetTypes.map((type) => ({ label: type, type, key: "type" }))
    },
    {
      category: t("overview:brand"),
      key: "eclass:brand",
      options: brandName.map((brand) => ({
        label: brand,
        type: brand,
        key: "eclass:brand"
      })),
    }
  ];

  const draftFilterOptions = [
    {
      category: t("overview:assetType"),
      key: "type",
      options: assetTypes.map((type) => ({ label: type, type, key: "type" }))
    },
    {
      category: t("overview:brand"),
      key: "eclass:brand",
      options: brandName.map((brand) => ({
        label: brand,
        type: brand,
        key: "eclass:brand"
      })),
    }
  ];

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

  const tabFilterOptions = [ modelFilterOptions, draftFilterOptions,archiveFilterOptions]

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    filterKey: string
  ) => {
    // Handle checkbox change
 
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
  
  const groupTemplate = (category: any) =>{
    return (
        <div className="filter_dropdown_group_title">{category.category}</div>
    )
  }
  
  const groupedOptionTemplate =  (option: any) => {
    return (
      <>
        <label style={{ marginLeft: "0.5em" }} className="filter_dropdown_item">
        <input
          type="checkbox"
          value={option.type}
          onChange={(e) => handleChange(e, option.key)}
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
        options={tabFilterOptions[activeTabIndex] || modelFilterOptions}
        optionLabel="category"
        placeholder="Filter"
        itemTemplate={(option) => groupedOptionTemplate(option)}
        panelClassName="global_dropdown_panel"
        optionGroupLabel="category"
        optionGroupTemplate={(option) => groupTemplate(option)}
        optionGroupChildren="options"
      />
    </div>
  );
};

export default DropdownWithCustomOptions;