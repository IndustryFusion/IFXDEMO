import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { useTranslation } from "next-i18next";
import FilterDropdown from "../assetOverview/filter-dropdown";
import { useState } from "react";


const TableHeader: React.FC<any> = ({
  enableReordering,
  setEnableReordering,
  selectedGroupOption,
  setSelectedGroupOption,
  globalFilterValue,
  onFilter,
  selectedFilters,
  setSelectedFilters,
  groupOptions,
  tableData,
  activeTab,
  handleRefresh,
  setFilterBatches,
  filterBatches,
  dropdownOptions
}) => {
  const { t } = useTranslation(["overview", "placeholder"]);
  const [selectedFilterOption, setSelectedFilterOption] = useState(null);

  console.log("filterBatches here is", filterBatches);
  

  const CustomOptions = (option: any) => {
    return (
      <>
        <label htmlFor="" className="filter_dropdown_item">
          <input
            type="checkbox"
            name="groupOption"
            id=""
            checked={selectedGroupOption === option.value}
            onChange={() => setSelectedGroupOption(option.value)}
          />
          {option.label}
        </label>
      </>
    );
  };

  const CustomFilterOptions = (option: any) => {
    return (
      <>
        <label htmlFor="" className="filter_dropdown_item">
          <input
            type="checkbox"
            name="filterOption"
            id=""
            checked={filterBatches === option.value}
            onChange={() => setFilterBatches(option.value)}
          />
          {option.label}
        </label>
      </>
     );
     };

  const handleCheckboxSelection = (option: string) => {
    const value = selectedGroupOption === option? null : option;
    setSelectedGroupOption(value);
  };



  return (
    <>
      <div className="table-header flex justify-content-between">
        <div className="search-container flex align-items-center justify-content-center">
          <img src="/search_icon.svg" alt="search-icon" className="product_search_icon" />
          <InputText
            className="search-input"
            value={globalFilterValue}
            onChange={onFilter}
            placeholder={t("placeholder:search")}
          />
          <div className="flex justify-content-between align-items-center filter-dropdown ml-3">
            <Dropdown
            optionLabel="label"
            optionValue="value"
            value={filterBatches}
            options={dropdownOptions}
            onChange={(e)=>setFilterBatches(e.value)}
            panelClassName="global_dropdown_panel"
            itemTemplate={(option) => CustomFilterOptions(option)}
            />
          </div>
          <div className="refresh-container">
          <button
          onClick={handleRefresh}
          className="refresh-asset-btn"
          aria-label="Refresh Assets"
          >
          <i className="pi pi-refresh refresh-asset-icon"></i>
          </button>
          </div>
        </div>
        <div className="right-content">
          <ul>
            <div className="global-button is-grey dropdown table_filter_dropdown">
              <img
                src="/filter_icon.svg"
                alt="group-icon"
              />
              <FilterDropdown
                filterProp={selectedFilters}
                setFilterProp={setSelectedFilters}
                tableData={tableData}
                activeTab={activeTab}
              />
            </div>
            <div className="global-button is-grey dropdown table_filter_dropdown">
              <img
                src="/group_icon.svg"
                alt="group-icon"
              />
              <Dropdown
                optionLabel="label"
                placeholder={t("overview:group")}
                options={groupOptions}
                onChange={(e) => handleCheckboxSelection(e.value)}
                itemTemplate={(option) => CustomOptions(option)}
                panelClassName="global_dropdown_panel"
              />
            </div> 
            <button onClick={() => { setEnableReordering(!enableReordering) }} className={`table_manage_columns_btn ${enableReordering ? "selected" : ""}`}>
              <img
                src="/manage-cols.svg"
                alt="group-icon"
              />
              <div>{t("overview:manage_col")}</div>
            </button>
          </ul>
        </div>
      </div>
    </>
  );
};
export default TableHeader;
