import React, { useState, useRef, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { ProgressBar } from 'primereact/progressbar';
import { Tag } from 'primereact/tag';
import { Toast } from 'primereact/toast';
import { showToast } from '@/utility/toast';
import axios from "axios";
import { store } from '@/redux/store';
import { importCsvFile, importExcelFile, prefixJsonKeys, postJsonData, getCompanyIfricId } from '@/utility/asset';
import { updateAssetData } from "@/redux/asset/assetsSlice";
import { updateAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
import { useDispatch } from "react-redux";
import { useTranslation } from 'react-i18next';
import { getSubDppAccessByIfricId } from '@/utility/auth';
import { getAccessGroup } from "@/utility/indexed-db";

interface FileImportDialogProps {
  visible: boolean;
  onHide: () => void;
  accessgroupIndexDb: Record<string,any>;
}

const FileImportDialog: React.FC<FileImportDialogProps> = ({ visible, onHide, accessgroupIndexDb }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importProgress, setImportProgress] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useRef<Toast>(null);
  const dispatch = useDispatch();
  const { t } = useTranslation(["overview", "placeholder"]);
  const [tooltipContent, setTooltipContent] = useState<string>("");
  const [hasPermission, setHasPermission] = useState<boolean>(true);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && (file.name.endsWith('.xlsx') || file.name.endsWith('.csv') || file.name.endsWith('.xls'))) {
      setSelectedFile(file);
      await handleFileImport(file);
    } else {
      showToast(toast, 'error', 'Error', 'Unsupported file extension, only Excel and CSV files are supported');
      setSelectedFile(null);
    }
  };

  const handleFileImport = async (file: File) => {
    try {
      setIsImporting(true);
      const state = store.getState();
      const templates = state.templates.templates;
      let jsonData;

      if (file.name.endsWith(".csv")) {
        jsonData = await importCsvFile(file);
      } else {
        jsonData = await importExcelFile(file);
      }

      const filteredData = jsonData.slice(6); // Filter out the first six rows
      const prefixedData = prefixJsonKeys(filteredData);

      const finalData = await Promise.all(
        prefixedData.map(async (item) => {
          try {
            const assetCategory = item.asset_category;
            const matchingTemplate = templates.find(template =>
              template.parsedData.$id.toLowerCase().includes(assetCategory.toLowerCase())
            );

            const dataToPost = {
              type: matchingTemplate ? matchingTemplate.parsedData.$id : "https://industry-fusion.org/base/v0.1/common",
              title: matchingTemplate ? matchingTemplate.title : "Common template",
              company_ifric_id: await getCompanyIfricId(),
              properties: item,
            };

            return dataToPost;
          } catch (error) {
            throw error;
          }
        })
      );

      await postJsonData(finalData, toast);

      showToast(toast, 'success', 'Success', 'File import completed');
      setTimeout(()=>{
        handleDialogHide();
       },2000)
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, 'error', 'Error', `Error during file import: ${error}`);
      }
    } finally {
      setIsImporting(false);

      // delete asset and series redux for reload after successfull asset import
      dispatch(updateAssetData([]));
      dispatch(updateAssetSeries([]));
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = '/IFF-sample-data/IFF_Standard_Format.xlsx';
    link.download = 'IFF_Standard_Format.xlsx';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(toast, 'info', 'Download Started', 'Sample file download initiated');
  };

  const handleDialogHide = () => {
    if (!isImporting) {
      setSelectedFile(null);
      setImportProgress(0);
      onHide();
    }
  };

  const headerContent = (
    <div className="flex align-items-center gap-2">
      <i className="pi pi-file-excel" style={{ fontSize: '1.5rem', color: '#4CAF50' }}></i>
      <span className="font-bold">Import Assets from Excel</span>
    </div>
  );

  const progressBarStyle = {
    height: '10px',
    backgroundColor: '#e0e0e0',
  };

  const progressBarValueStyle = {
    backgroundColor: '#333333',
  };

  const fetchSubscriptionDetails = async () => {
    try { 
      const company_ifric_id = await getCompanyIfricId();
      const response = await getSubDppAccessByIfricId(company_ifric_id);
      if(!accessgroupIndexDb) {
        const data = await getAccessGroup();
        accessgroupIndexDb = data.access_group;
      }
      
      if(!accessgroupIndexDb.create) {
        setHasPermission(false);
        setTooltipContent(t("overview:no_permission"));
      } 
      if(response?.data.asset_series_base_remaining <= 0) {
        setHasPermission(false);
        setTooltipContent(t("overview:model_limit_over"));
      }
      if(response?.data.dpp_base_storage_remaining <= 0 && response?.data.addon_storage_remaining <= 0) {
        setHasPermission(false);
        setTooltipContent(t("overview:model_limit_over"));
      }
    } catch(error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, 'error', 'Error', `Error during file import: ${error}`);
      }
    }
  }

  useEffect(() => {
    fetchSubscriptionDetails();
  },[accessgroupIndexDb])

  return (
    <Dialog 
      header={headerContent} 
      visible={visible} 
      onHide={handleDialogHide}
      style={{ width: '50vw' }} 
      breakpoints={{ '960px': '75vw', '641px': '100vw' }}
      footer={
        importProgress > 0 && (
          <div style={{ width: '100%' }}>
            <ProgressBar 
              value={importProgress} 
              showValue={false} 
              style={progressBarStyle}
              color={progressBarValueStyle.backgroundColor}
            />
            <p className="text-center mt-2" style={{ margin: 0 }}>{`${importProgress}% Completed`}</p>
          </div>
        )
      }
    >
      <Toast ref={toast} />
      <div className="p-fluid" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <h3>Instructions</h3>
          <p>Download the sample file to see the required format, then upload your Excel or CSV file containing asset data.</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '20px' }}>
          <Button
            label="Download Sample File"
            icon="pi pi-download"
            onClick={handleDownload}
            disabled={isImporting}
            style={{width: 'fit-content'}}
            className="global-button is-grey p-button-outlined p-button-success mb-3 ml-2"
          />
          <Button
            label="Upload from Computer"
            icon="pi pi-upload"
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting || !hasPermission}
            style={{width: 'fit-content'}}
            className="global-button p-button-outlined mb-3"
            tooltip={!hasPermission ? tooltipContent : undefined}
            tooltipOptions={{ position: "bottom", showOnDisabled: true }}
          />
        </div>
        <input 
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.csv,.xls"
          style={{ display: 'none' }}
          onChange={handleFileSelect}
        />
        {selectedFile && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
            <Tag value={selectedFile.name} icon="pi pi-file" severity="info" />
          </div>
        )}
      </div>
    </Dialog>
  );
};

export default FileImportDialog;
