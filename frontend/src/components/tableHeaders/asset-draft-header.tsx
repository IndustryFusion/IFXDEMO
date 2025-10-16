import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { useTranslation } from "next-i18next";
import FilterDropdown from "../assetOverview/filter-dropdown";


const ProductsDraftTableHeader: React.FC<any> = ({
  selectedGroupOption,
  setSelectedGroupOption,
  globalFilterValue,
  onFilter,
  selectedFilters,
  setSelectedFilters,
  groupOptions,
  tableData,
  activeTab,
  enableDraftReordering,
  setEnableDraftReordering
}) => {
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
    <>
      <div className="table-header flex justify-content-between">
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
            <button onClick={() => { setEnableDraftReordering(!enableDraftReordering) }} className={`table_manage_columns_btn ${enableDraftReordering ? "selected" : ""}`}>
              <img
                src="/manage-cols.svg"
                alt="group-icon"
              />
              <div> {t("overview:manage_col")}</div>
            </button>
          </ul>
        </div>
      </div>
    </>
  );
};
export default ProductsDraftTableHeader;
