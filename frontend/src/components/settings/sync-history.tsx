import { BreadCrumb } from "primereact/breadcrumb"
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import SyncHistoryTable from "../sync-history/sync-history-table";
import DetailsDialog from "../sync-history/details-dialog";
import { useState } from "react";

const SyncHistory: React.FC<any> =({ setVisible, settingsBreadcrumbs })=>{
  const [showDetails, setShowDetails] = useState(false);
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

    const home = settingsBreadcrumbs.home;
    const items = settingsBreadcrumbs.items;

    return(
        <>
         <div className="flex justify-content-between align-items-center profile-navbar">
        <BreadCrumb model={items} home={home} />
        <div>
          <img
            className="close-icon"
            onClick={() => setVisible(false)}
            src="/close-icon.png"
            alt="close-icon"
          />
        </div>
        </div>
        <div>
          <div>
      	<div className="flex justify-content-between align-items-center sync-history-header mt-4 ml-3">
            <div className="search-container">
              <img src="/search_icon.jpg" alt="search-icon" />
              <InputText
                className="search-input"
                placeholder="Search"
              />
            </div>
            <div className="flex gap-1 align-items-center">
              <img
                src="/filter_icon.jpg"
                alt="group-icon"
                style={{ marginRight: "8px" }}
              />
              <Dropdown
                optionLabel="label"
                placeholder="Filter"
                options={filterOptions}
                itemTemplate={(option) => CustomOptions(option)}
              />
            </div>
          </div>
          <SyncHistoryTable setShowDetails={setShowDetails} />
          {showDetails && (
            <DetailsDialog visible={showDetails} setVisible={setShowDetails} />
          )}
	     </div>
       </div>
       
        </>
    )
}
export default SyncHistory;