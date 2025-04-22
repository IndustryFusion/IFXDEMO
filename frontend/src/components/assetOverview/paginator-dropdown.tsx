import { Dropdown } from "primereact/dropdown";
import "../../styles/asset-overview/paginator.css";
import { FaCheck } from "react-icons/fa6";
import { useState } from "react";

const PaginatorDropdown = ({ selectedRowsPerPage, onRowsPerPageChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const options = ["10", "20", "30", "40", "50", "100"].map((value) => ({
    label: `${value} Records Per Page`,
    value,
  }));

  
  const handleDropdownChange = (e) => {
    onRowsPerPageChange(e.value);
  };

  const itemTemplate = (option) => (
    <div className="dropdown-item flex align-items-center">
      {/* {selectedRowsPerPage === option.value && <img src="/tick-paginator.svg" className="checkmark-icon mr-2" />} */}
      <span>{option.label}</span>
    </div>
  );
  return (
    <div className={`custom-pagination-dropdown ${isOpen ? 'open' : ''}`}>
    <Dropdown
      value={selectedRowsPerPage}
      options={options}
      onChange={handleDropdownChange}
      placeholder="Select Rows Per Page"
      className=" table-paginator-dropdown"
       panelClassName="table-paginator-panel"
       itemTemplate={itemTemplate} 
       onFocus={() => setIsOpen(true)}
       onHide={() => setIsOpen(false)}  
    />
    </div>
  );
};

export default PaginatorDropdown;
