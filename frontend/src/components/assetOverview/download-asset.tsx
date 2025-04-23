import React, { useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { FiDownload } from "react-icons/fi";
import ExportQRDialog from "./export-qr-dialog";
import { Asset } from "@/interfaces/assetTypes";
import { Tooltip } from "primereact/tooltip";

interface ImportAssetDropdownProps {
  assetsSelected: Asset[];
  setQrBulkDialog?: React.Dispatch<React.SetStateAction<boolean>>; // Optional
}

const ImportAssetDropdown:React.FC<ImportAssetDropdownProps> = ({assetsSelected, setQrBulkDialog }) => {
  const [downloadOptions, setDownloadOptions] = useState([
    { label: "Export DPPs", value: "DPP" },
    { label: "Export QR", value: "QR" },
  ]);
  const [dialogVisible, setDialogVisible] = useState(false);

  const valueTemplate = (option:any) => {
    return (
     <div className="print-qr"
     data-pr-tooltip="Bulk Print QR" data-pr-position="top"
     >
      <Tooltip target=".print-qr" />
      <img src="/menu-model/printer-white.svg" alt="print-qr" className="mr-2" />
     </div>  
    ) 
  };
  console.log("assetsSelected",assetsSelected)
  const handleDropdownChange = (e) => {
    if (e.value === "QR") {
      //setDialogVisible(true);
      if (setQrBulkDialog) {
        setQrBulkDialog(true);
      }
    }
  };
  return (
    <>
      <Dropdown
        onChange={handleDropdownChange}
        options={downloadOptions}
        placeholder="Import Asset"
        valueTemplate={valueTemplate}
        className="download-asset-dropdown"
      />
      {dialogVisible && 
      <ExportQRDialog 
      exportQRProp = {dialogVisible}
      setExportQRProp = {setDialogVisible}
      assetsSelected={assetsSelected}
      />}
    </>
  );
};

export default ImportAssetDropdown;
