import { useTranslation } from "next-i18next";
import { useRouter } from "next/router";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { TabPanel, TabView } from "primereact/tabview";
import { useEffect, useRef, useState } from "react";
import "@/styles/asset-overview/overview-header.css"
import { getAccessGroup } from "@/utility/indexed-db";
import { getSubDppAccessByIfricId } from "@/utility/auth";
import axios from "axios";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import { customDataTableTemplate } from "@/utility/restriction";
import { importAssets, importModelCount } from "@/utility/asset";
import { ProgressBar } from 'primereact/progressbar';
import ImportDialog from "@/components/assetOverview/import-dialog";
import { fetchAssetSeriesAsync } from '@/redux/asset-series/assetSeriesSlice';
import { fetchModelObjects } from '@/redux/model-objects/modelObjectsSlice';
import { updateAssetData } from "@/redux/asset/assetsSlice";
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';


type overviewHeaderProps = {
  assetCount: number;
  activeTab: string;
  setActiveTab: React.Dispatch<React.SetStateAction<string>>;
  accessgroupIndexDb: any;
};

const OverviewHeader: React.FC<overviewHeaderProps> = ({
  assetCount,
  activeTab,
  setActiveTab,
  accessgroupIndexDb,
}) => {
  const { t } = useTranslation(["overview", "placeholder"]);
  const toast = useRef<Toast>(null);
  const dropdownRef = useRef(null);
  const createBtnRef = useRef(null);
  const router = useRouter();
  const [startProgress, SetStartProgress] = useState<boolean>(false);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [processedCount, setProcessedCount] = useState<number>(0);
  const [productCount, setProductCount] = useState<number>(0);
  const [importModel, setImportModel] = useState<Record<string,any>[]>([]);
  const [importProductCount, setImportProductCount] = useState<number>(0);
  const [importDialog, setImportDialog] = useState<boolean>(false);
  const [isImportClicked, setIsImportClicked] = useState<boolean>(false);
  const [importResponseData, setImportResponseData] = useState<Record<string,any>>({});
  const dispatch = useDispatch<AppDispatch>();

  const assetOptions = [
    { label: t("overview:create_item_1"), value: "single", image: "/menu-model/product-icon.svg", hasPermission: accessgroupIndexDb?.create },
    { label: t("overview:create_item_3"), value: "model", image: "/menu-model/product-model.svg", hasPermission: accessgroupIndexDb?.create }
  ];

  const importOptions=[
    { label: t("overview:action_item_1"), value: "FILE" , image:"/menu-model/file-import.svg"},
    { label: t("overview:action_item_2"), value: "SCANNER", image:"/menu-model/scanner-import.svg" },
    { label: t("overview:action_item_3"), value: "ERP",image:"/menu-model/erp-import.svg"},
    { label: t("overview:action_item_4"), value: "BulkQR",image:"/menu-model/print-qr-icon.svg"},
    { label: t("overview:action_item_5"), value: "Certificate",image:"/menu-model/certificate-icon.svg" },
  ];
  
  const optionTemplate = (option: any) => {
    return customDataTableTemplate(option, handleAssetOptionSelect);
  };

  const actionsTemplate = (option: any) => {
    const isDisabled = option.value === "SCANNER" ;
    return (
      <div
        className={`custom-dropdown-item flex align-items-center ${isDisabled ? "disabled-option" : ""}`}
        style={{ opacity: isDisabled ? 0.5 : 1, pointerEvents: isDisabled ? "none" : "auto" }}
      >
        <img src={option.image} alt={option.label} className="dropdown-icon" />
        <span className="action-items-text">{option.label}</span>
      </div>
    );
  };


  useEffect(() => {
    // const savedTab = localStorage.getItem('activeTab');
    // if (savedTab) {
    //   setActiveTab(savedTab);
    // }
    try{
      const checkSubDppAccess = async () => {
        const data = await getAccessGroup();
        if (data) { 
          const company_ifric_id = data.company_ifric_id
          // const result = await getSubDppAccessByIfricId(company_ifric_id);
          // if (result && result.data.asset_series_base_remaining == 0) {
          //    setIsSubmitDisabled(true);
          // }
        };
      };

      checkSubDppAccess();
    }
    catch(error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, 'error', 'Error', error.response?.data.message);
      } else {
        showToast(toast, 'error', 'Error', error.message || 'Error fetching subscription access');
      }
    }
  }, []);

  const handleAssetOptionSelect = (selectedValue: any ) => {
    if (selectedValue === "single") {
      router.push("/asset/create/create-pdt");
    } else if (selectedValue === "batch") {
      router.push("/asset/create/create-batch-assets");
    } else if(selectedValue === "model"){
      router.push("model-object/pdt-model");
    }
  };

  const handleImportAsset = async () => {
    try {
      SetStartProgress(true);
      await importAssets((data) => {
        if(data.total) {
          setProductCount(data.total);
        }

        if(data.processed) {
          setProcessedCount(data.processed); 
        }
        setProgressPercent(data.percent); 
        if(data.message) {
          // fetch model and product data to update redux
          dispatch(fetchAssetSeriesAsync());
          dispatch(fetchModelObjects());
          dispatch(updateAssetData([]));
          setImportResponseData(data);
          setTimeout(() => {
            // setImportDialog(false);
            showToast(toast, 'success', 'Success', data.message);
            SetStartProgress(false);
            setProductCount(0);
            setProcessedCount(0);
            setProgressPercent(0);
            setImportModel([]);
          }, 1000);
          return;
        }
      });
    } catch(error: any) {
      console.error("Failed to fetch access group:", error);
      if (axios.isAxiosError(error)) {
        showToast(toast, 'error', 'Error', error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to import assets");
      }
      setImportDialog(false);
      SetStartProgress(false);
      setProductCount(0);
      setProcessedCount(0);
      setProgressPercent(0);
      setImportModel([]);
    }
  }

  const handleImportDialog = async () => {
    try {
      setImportDialog(true);
      setIsImportClicked(true);
      const response = await importModelCount();
      if(response) {
        setImportModel(response.modelData);
        setImportProductCount(response.productCount);
      }
    } catch(error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, 'error', 'Error', error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to import assets");
      }
    } finally {
      setIsImportClicked(false);
    }
  }

  const tabNames = ["Assets", "Draft", "Archive"]
  const handleTabChange = (e) => {
    const newTab = tabNames[e.index] || "Assets";
    setActiveTab(newTab);
    //localStorage.setItem('activeTab', newTab);
  };
  const tabTranslations: Record<string, string> = {
    Assets: "overview:second_header_text",
    Draft: "overview:drafts",
    Archive: "overview:archives", 
  };

  const tooltipContent = "You don't have access";
  return (
    <>
    <Toast ref={toast} />
      <div className="asset-header">
        <div className="flex justify-content-between">
          <div className="flex">
            <p className="total-assets-text">
              <span className="asset-count mr-1">{assetCount}</span>
              <span className="asset-text">{t(tabTranslations[activeTab])}</span>
            </p>

            <div>
              <TabView
                className="asset-tabs"
                activeIndex={tabNames.indexOf(activeTab)}
                onTabChange={handleTabChange}
              >
                <TabPanel header={t("overview:second_header_text")}></TabPanel>
                <TabPanel header={t("overview:drafts")}></TabPanel>
                <TabPanel header={t("overview:archived")}></TabPanel>
              </TabView>
            </div>
          </div>
          <div className="quick_actions_button_group flex justify-content-center align-items-center gap-2">
            <div className="global-button dropdown">
              <Dropdown
                value={null}
                optionLabel="label"
                placeholder={t("overview:create")}
                options={assetOptions}
                className="custom-dropdown"
                panelClassName="global_dropdown_panel"
                itemTemplate={optionTemplate}
              />
              <img
                src="/add_asset_icon.svg"
                width="20"
                height="20"
                alt="plus icon"
                className="add-asset-icon"
              />
            </div>
            {/* <div className="global-button is-grey dropdown">
              <Dropdown
                optionLabel="label"
                placeholder={t("overview:action")}
                options={importOptions}
                itemTemplate={actionsTemplate}
                panelClassName="global_dropdown_panel"
                style={{ backgroundColor: "transparent"}}
              />
              <img src="/actions-icon.svg" alt="Copy" width={14} height={14} />
            </div> */}
            {/* <div className="global-button is-grey dropdown"></div> */}
            <div>
              <Button
                className="global-button is-grey import_items_button"
                disabled={accessgroupIndexDb?.create !== true} 
                tooltip={!accessgroupIndexDb?.create ? tooltipContent : undefined}
                tooltipOptions={{ position: 'bottom', showOnDisabled: true }}
                onClick={handleImportDialog}
              >
                {t("overview:import_products")}
                <img src="/button_icons/download_icon.svg" alt="plus icon" width={20} height={20} />
              </Button>
            </div>
            <div className="global-button is-grey dropdown"></div>
            {/* <div className={` global-button product-create-btn
           ${!accessgroupIndexDb?.create ? "disabled-dropdown" : "" }`}
           onClick={() => createBtnRef?.current?.show()} 
           >
              <Dropdown
                value={null}
                optionLabel="label"
                placeholder={t("overview:create")}
                options={assetOptions}
                className="custom-dropdown"
                onChange={handleAssetOptionSelect}
                disabled={!accessgroupIndexDb?.create}
                appendTo="self"
                panelClassName="global_dropdown_panel create_dropdown"
                itemTemplate={optionTemplate} 
                ref={createBtnRef}
              />
              <img
                src="/add_asset_icon.svg"
                width="20"
                height="20"
                alt="plus icon"
                className="add-asset-icon"
              />
            </div>
            <div   
            className="global-button is-grey action-dropdown "
            onClick={() => dropdownRef?.current?.show()} 
            >
              <Dropdown
                appendTo="self"
                ref={dropdownRef} 
                optionLabel="label"
                placeholder={t("overview:action")}
                options={importOptions}
                onChange={(e) => onImportOptionSelect(e.value)}
                itemTemplate={actionsTemplate}
                panelClassName="global_dropdown_panel action_dropdown_panel"
                disabled={!accessgroupIndexDb?.create }
                tooltip={!accessgroupIndexDb?.create && tooltipContent  ?  t("overview:model_count_reach")  : undefined }
                style={{ backgroundColor: "transparent"}}
                tooltipOptions={{ position: "bottom", showOnDisabled: true }}
              />
              <img src="/actions-icon.svg" alt="Copy" width={14} height={14} />
            </div> */}
            
          </div>
        </div>
      </div>
    <ImportDialog
      importDialog={importDialog}
      setImportDialog={setImportDialog}
      handleImportAsset={handleImportAsset}
      selectedModels={importModel}
      startProgress={startProgress}
      productCount={productCount}
      processedCount={processedCount}
      isImportClicked={isImportClicked}
      importProductCount={importProductCount}
      importResponseData={importResponseData}
    />
    </>
  );
};

export default OverviewHeader;
