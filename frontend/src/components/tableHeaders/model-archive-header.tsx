import { InputText } from "primereact/inputtext";
import DropdownWithCustomOptions from "../assetOverview/custom-dropdown";
import { useTranslation } from "react-i18next";
import { Dropdown } from "primereact/dropdown";

const ModelAcrhiveHeader:React.FC<any> =({
  enableReordering,
  setEnableReordering,
    globalFilterValue,
    onFilter,
    selectedFilters,
    setSelectedFilters,
    activeTab,
    assetData,
    selectedGroupOption ,
    setSelectedGroupOption,
    groupOptions
  })=>{
    const { t } = useTranslation(["overview", "placeholder"]);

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
  
    const handleCheckboxSelection = (option: string) => {
      const value = selectedGroupOption === option? null : option;
      setSelectedGroupOption(value);
    };
  
    return (
      <div
        className="table-header flex justify-content-between pl-0"
      >
        <div className="search-container">
          <img src="/search_icon.svg" alt="search-icon" />
          <InputText
            className="search-input"
            value={globalFilterValue}
            onChange={onFilter}
            placeholder={t("placeholder:search")}
          />
        </div>
        <div className="right-content">
          <ul>
            <div className="global-button is-grey dropdown table_filter_dropdown">
              <img
                src="/filter_icon.svg"
                alt="group-icon"
                style={{ marginRight: "8px", marginBottom: "-1px" }}
              />
              <DropdownWithCustomOptions
                filterProp={selectedFilters}
                setFilterProp={setSelectedFilters}
                tableData={assetData}
                activeTab={activeTab}
              />
            </div>
            <div className="global-button is-grey dropdown table_filter_dropdown">
                <img
                  src="/group_icon.svg"
                  alt="group-icon"
                  style={{ marginRight: "8px", marginBottom: "-2px" }}
                  onClick={()=>setSelectedGroupOption(null)}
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
            <button
                onClick={() => {
                  setEnableReordering(!enableReordering);
                }}
                className={`table_manage_columns_btn ${
                  enableReordering ? "selected" : ""
                }`}
              >
                <img src="/manage-cols.svg" alt="group-icon" />
                <div> {t("overview:manage_col")}</div>
              </button>
          </ul>
        </div>
      </div>
    );
}

export default ModelAcrhiveHeader;