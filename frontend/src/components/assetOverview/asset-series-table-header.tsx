import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { useTranslation } from "next-i18next";
import { useState } from "react";

const AssetSeriesTableHeader: React.FC<any> = ({
  enableReordering,
  setEnableReordering,
  globalFilterValue,
  onFilter,
  filterBatches,
  setFilterBatches,
  dropdownOptions
}) => {
  const { t } = useTranslation(["overview", "placeholder"]);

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


  return (
    <>
      <div className="series-table-header flex gap-4">
        <div className="search-container">
          <img src="/search_icon.svg" alt="search-icon" />
          <InputText
            className="search-input"
            value={globalFilterValue}
            onChange={onFilter}
            placeholder={t("placeholder:search")}
          />
        </div> 
        {/* <div className="flex justify-content-between align-items-center filter-dropdown m-0">
            <Dropdown
            optionLabel="label"
            optionValue="value"
            value={filterBatches}
            options={dropdownOptions}
            onChange={(e)=>setFilterBatches(e?.value)}
            panelClassName="global_dropdown_panel"
            itemTemplate={(option) => CustomFilterOptions(option)}
            />
          </div> */}
      </div>
    </>
  );
};
export default AssetSeriesTableHeader;
