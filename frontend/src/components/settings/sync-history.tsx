import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import SyncHistoryTable from "../sync-history/sync-history-table";
import { useState } from "react";
import DataBanner from "./data-banner";

export default function SyncHistory() {
  const [filterOptions, setFilterOptions] = useState([
    { label: "User name", value: "user_name" },
    { label: "Action", value: "action" },
    { label: "Date", value: "" },
  ]);

  const CustomOptions = (option: any) => {
    return (
      <>
        <label htmlFor="">
          <input type="checkbox" name="filterOption" className="mr-2" />
          {option.label}
        </label>
      </>
    );
  };

  return (
    <div className="settings_tab_content">
      <DataBanner />
        <div>
          <div className="flex justify-content-between align-items-center sync-history-header" style={{padding: '0px 0px 5px'}}>
            <div className="search-container">
              <img src="/search_icon.svg" alt="search-icon" />
              <InputText className="search-input" placeholder="Search" />
            </div>
            <div className="flex gap-1 align-items-center hover_state_group">
              <img
                src="/filter_icon.svg"
                alt="group-icon"
                style={{ marginRight: "8px", marginBottom: "-1px" }}
              />
              <Dropdown
                optionLabel="label"
                placeholder="Filter"
                options={filterOptions}
                itemTemplate={(option) => CustomOptions(option)}
              />
            </div>
          </div>
          <SyncHistoryTable />
        </div>
    </div>
  );
};
