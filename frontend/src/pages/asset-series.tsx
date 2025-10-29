import Navbar from "@/components/navbar";
import SettingsDialog from "@/components/settings/settings-dialog";
import Sidebar from "@/components/sidebar";
import { useEffect, useRef, useState } from "react";
import "../styles/asset-series.css";
import SeriesHeader from "@/components/model-overview/series-header";
import SeriesCard from "@/components/model-overview/series-card";
import { getAccessGroup } from "@/utility/indexed-db";
import { Toast, ToastMessage } from "primereact/toast";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState, store } from "@/redux/store";
import { Asset, AssetDraft } from "@/interfaces/assetTypes";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { fetchTemplates } from "@/redux/templates/templatesSlice";
import SeriesCardHeader from "@/components/model-overview/series-card-header";
import { fetchAssetsRedux } from "@/redux/asset/assetsSlice";
import { getCompanyModelObject, deleteModelObject, archiveModelObject } from "@/utility/asset";
import { AssetSeriesNavigationTour } from "@/components/ui-navigation-guide/asset-series-tour";
import { fetchAssetSeriesAsync , selectAssetSeries, selectAssetSeriesLoading, updateAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
import LoadingScreen from "@/components/loader/block-ui-loader";
import OverviewCards from "@/components/model-overview/overview-cards";
import ModelTable from "@/components/model-objects/model-table";
import { fetchModelDrafts, updateModelDraft } from "@/redux/draft/modelDraftByCompanyIfricId";
import DraftsTable from "@/components/model-overview/drafts-table";
import {
  fetchAssets,
  getCompanyIfricId,
} from "@/utility/asset";
import { Dialog } from "primereact/dialog";
import ErpSettings from "@/components/settings/erp-settings";
import { getAllModelsByCompanyIfricId } from "@/utility/form-util";
import ModelDraftHeader from "@/components/tableHeaders/model-draft-header";
 import { fetchAllAssetSeries, fetchModelArchiveData, filterDraftProducts, filterProductModels} from "@/utility/asset-series";
import { deleteModelDraftByName, deleteSelectedModelDrafts } from "@/utility/product-drafts";
import { createRoot } from "react-dom/client";
import ArchiveTable from "@/components/model-overview/archive-table";
import PaginatorDropdown from "@/components/assetOverview/paginator-dropdown";
import { updateAssetData } from "@/redux/asset/assetsSlice";

interface AssetSeriesData {
  product_name: string;
  asset_manufacturer_name?: string;
  product_image: string | null;
  total_assets: number;
  total_digital_twin: number;
};
type ExpandValue = {
  [key: string]: boolean;
};
type Model = {
  type: string;
};

const API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL || '';

const AssetSeries = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { drafts, status } = useSelector((state: RootState) => state.modelDrafts);
  const seriesData = useSelector(selectAssetSeries);
  const [isSettingsDialogVisible, setIsSettingsDialogVisible] = useState(false);
  const [assetSeriesCount, setAssetSeriesCount] = useState(0);
  const [archivesCount, setArchivesCount] = useState(0);
  const [accessgroupIndexDb, setAccessgroupIndexedDb] = useState<any>(null);
  const [sortedData, setSortedData] = useState<any[]>([]);
  const [originalModelData, setOriginalModelData] = useState<any[]>([]);
  const [globalFilterValue, setGlobalFilter] = useState<string>("");
  const [draftFilterValue, setDraftFilter] = useState<string>("");
  const [selectedFilters, setSelectedFilters] = useState({});
  const [draftSelectedFilters, setDraftSelectedFilters] = useState({});
  const [selectedGroupOption, setSelectedGroupOption] = useState(null);
  const [selectedDraftGroupOption, setSelectedDraftGroupOption] = useState(null);
  const [enableReordering, setEnableReordering] = useState<boolean>(false);
  const [enableDraftReordering, setEnableDraftReordering] = useState<boolean>(false);
  const [selectedAssets, setSelectedAssets] = useState<Asset[]>([]);
  const [assetSeriesData, setAssetSeriesData] = useState(seriesData);
  const [showSelectedAsset, setShowSelectedAsset] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<(Asset & AssetDraft) | null>(null);
  const [expandValue, setExpandValue] = useState<ExpandValue>({});
  const [showExtraCard, setShowExtraCard] = useState<boolean>(false);
  const [modelPagination, setModelPagination] = useState({
    currentPage: 0,
    selectedRowsPerPage: "10",
  });  
  const [modelDraftPagination, setModelDraftPagination] = useState({
    currentPage: 0,
    selectedRowsPerPage: "10",
  });
  const [modelArchivePagination, setModelArchivePagination] = useState({
    currentPage: 0,
    selectedRowsPerPage: "10",
  });

  const [activeTab, setActiveTab] = useState("Active");
  const tabNames = ["Active", "Draft", "Archive"];
  const activeTabIndex = tabNames.indexOf(activeTab);
  const [groupOptions, setGroupOptions] = useState([
    { label: "Product Type", value: "type" },
    { label: "Brand", value: "properties.brand" },
    { label: "Creation Date", value: "meta_data.created_at" },
    { label: "Updation Date", value: "meta_data.updated_at" }
  ]);
  const [activeOverviewCard, setActiveOverviewCard] = useState({
    "allAssets":true,
    "certifiedAssets": false,
    "uncertifiedAssets": false,
    "isPDT": false,
    "isDPP": false
  });
  const [isFileImportDialogVisible, setIsFileImportDialogVisible] =useState(false);
  const [erpVisible, setERPVisible] = useState(false);
  const [dailogVisible, setDailogVisible] = useState(false);
  const [modelDraftsCount, setModelDraftsCount] = useState(0);
  const [selectedDraftModels, setSelectedDraftModels] = useState<Asset[]>([]);
  const [modelDraftsData, setModelDraftsData] = useState<any[]>([]);
  const [originalModelDraftsData, setOriginalModelDraftsData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showOverviewCards, setShowOverviewCards] = useState(true);
  const toast = useRef<Toast>(null);
  const router = useRouter();
  const loaded = useSelector(selectAssetSeriesLoading);
  const { t } = useTranslation(["overview", "placeholder", "series"]);
  const cm = useRef<any>(null);
  const isAssetSeriesPresent = useSelector((state: RootState) => state.assetSeries.isDataPresent);
  const [archiveData, setArchiveData] = useState([]);


  

  const fetchDraftModels = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await getAllModelsByCompanyIfricId(API_URL, toast);
      if(response) {
        setModelDraftsData(response.reverse());
        setOriginalModelDraftsData(response.reverse());
        setModelDraftsCount(response.length || 0);
       dispatch(updateModelDraft(response.reverse()));
      }
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  };

  const handleClick = (event: React.MouseEvent, rowData: Asset & AssetDraft) => {
    event.preventDefault();
    setSelectedProduct(rowData);
    if (cm.current) {
      cm.current.show(event);
    }
  };
  
  const handleImportOptionSelect = (option: string) => {
    switch (option) {
      case "ERP":
        //setInitialContent("ERPSettings");
        setERPVisible(true);
        setDailogVisible(true);
        break;
      case "FILE":
        setIsFileImportDialogVisible(true);
        break;
      case "SCANNER":
        break;
      default:
        console.error("Unknown import option");
    }
  };
 
  const handleSelect = (rowData: Asset & AssetDraft) => {
    setShowExtraCard(true);
    setSelectedProduct(rowData);
  };

  const actionItemsTemplate = (rowData: Asset) => {
    return (
      <button
        className="context-menu-icon-btn"
        onClick={(e) => handleClick(e, rowData)}
      >
        <img
          src="/context-menu.svg"
          alt="context-menu-icon"
          className="context-menu-icon"
        />
      </button>
    );
  };
  const assetIdBodyTemplate = (rowData: any) => {
    const key = expandValue[rowData?.id] || false;
    const formatId = (id:string) => {
      if (!id) return '';
      if (key) return id; 
      
      const prefix = 'urn:ifric';
      const lastNine = id.slice(-9);
      return (
        <span className="formatted-id">
          <span className="id-prefix">{prefix}</span>
          <span className="id-dots">...</span>
          <span className="id-suffix">{lastNine}</span>
        </span>
      );
    };
    return (
      <div style={{ width: "220px" }}>
        <div
          className="flex gap-1 justify-content-left align-items-center tr-text"
          style={{ width: "271px" }}
        > 
          <p className={key ? "expand-id-text" : "id-text1"}>{formatId(rowData.id)}</p>
        </div>
      </div>
    );
  };

  const showToast = (
    severity: ToastMessage["severity"],
    summary: string,
    message: string
  ) => {
    toast.current?.show({
      severity: severity,
      summary: summary,
      detail: message,
      life: 8000,
    });
  };

  const fetchAccessGroup = async () => {
    try {
      const data = await getAccessGroup();      
      setAccessgroupIndexedDb(data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast("error", "Error", error.response.data.message );
      } else {
        showToast("error", "Error", "Failed to fetch access group data");
      }
    }
  };

  const onPage = (event) => {
    if (activeTab === "Active") {
      setModelPagination((prev) => ({
        ...prev,
        currentPage: event.first / event.rows
      }));
    } else if (activeTab === "Draft") {
      setModelDraftPagination((prev) => ({
        ...prev,
        currentPage: event.first / event.rows
      }));
    }
    else if(activeTab === "Archive"){
      setModelArchivePagination((prev) => ({
        ...prev,
        currentPage: event.first / event.rows
      }))
    }
  }
  
  const toggleOverviewCards = () => {
    setShowOverviewCards((prev) => !prev);
  };

  useEffect(() => {
    if(seriesData.length) {
      setAssetSeriesData(seriesData);
      setSortedData(seriesData);
      setOriginalModelData(seriesData);
      setAssetSeriesCount(seriesData.length || 0);
    }
    if(seriesData.length === 0 && !isAssetSeriesPresent) {
      setAssetSeriesData([]);
      setSortedData([]);
      setOriginalModelData([]);
      setAssetSeriesCount(0);
    }
  },[seriesData])

  useEffect(() => {
    try {
      if (accessgroupIndexDb?.company_ifric_id && seriesData.length === 0 && isAssetSeriesPresent) {
        dispatch(fetchAssetSeriesAsync());
      }
    } catch(error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast("error", "Error", error.response.data.message );
      } else {
        showToast("error", "Error", error.message || "Failed to fetch templates" );
      }
    }
  }, [accessgroupIndexDb, dispatch, seriesData]);

  useEffect(() => {
    fetchAccessGroup();
  }, []);

  // useEffect(() => {
  //   if(!assets.length) {
  //     dispatch(fetchAssetsRedux());
  //   }
  // }, [dispatch]);

  // useEffect(() => {
  //   const fetchQuota = async () => {
  //     try {
  //       setQuota(assets.length !== 0 ? assets.length : null);
  //     } catch (error) {
  //       // Handle error appropriately
  //       console.error("Failed to fetch quota:", error);
  //     }
  //   };

  //   fetchQuota();
  // }, [assets]);

  useEffect(() => {
    setModelDraftsCount(drafts.length);
    setModelDraftsData(drafts);
    setOriginalModelDraftsData(drafts);
  }, [drafts])

  const fetchArchiveData = async () => {
    try {
      setIsLoading(true);
      const response = await fetchModelArchiveData();
      if(response){
        setArchiveData(response);
        setArchivesCount(response?.length);
      }
    } catch (error) {
      console.error("Error fetching modelArchives", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if(activeTab === 'Archive') {
      fetchArchiveData();
    }
  }, [activeTab])

  useEffect(() => {
    const storedModelPaginatorValue = localStorage.getItem("modelPaginationValue");
    const storedDraftPaginatorValue= localStorage.getItem("draftpaginatorValue");
    const storedModelArchivePaginatorValue = localStorage.getItem("modelArchivepaginatorValue");

    if (storedModelPaginatorValue) {
      setModelPagination((prev) => ({
        ...prev,
        selectedRowsPerPage: storedModelPaginatorValue
      }));
    }else if(storedDraftPaginatorValue){
      setModelDraftPagination((prev) => ({
        ...prev,
        selectedRowsPerPage: storedDraftPaginatorValue
      }));
    }else if(storedModelArchivePaginatorValue){
      setModelArchivePagination((prev) => ({
        ...prev,
        selectedRowsPerPage: storedModelArchivePaginatorValue
      }));
    }

      if(drafts.length === 0){
        fetchDraftModels();
      }

    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape" ) {
        setSelectedAssets([]);
        setShowSelectedAsset(false);
        // showToast("success", "success", "All assets deselected");      
        } 
    };
    window.addEventListener("keydown", handleEsc);

    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("modelPaginationValue", String(modelPagination.selectedRowsPerPage));
    localStorage.setItem("draftpaginatorValue", String(modelDraftPagination.selectedRowsPerPage));
    localStorage.setItem("modelArchivepaginatorValue", String(modelArchivePagination.selectedRowsPerPage));
  
    const paginator = document.querySelector(".p-paginator");
    if (paginator) {
      let dropdownContainer = paginator.querySelector(".custom-paginator-dropdown");
  
      if (!dropdownContainer) {
        dropdownContainer = document.createElement("div");
        dropdownContainer.classList.add("custom-paginator-dropdown");
        paginator.appendChild(dropdownContainer);
      }
  
        let root = dropdownContainer._reactRoot;
        if (!root) {
          root = createRoot(dropdownContainer);
          dropdownContainer._reactRoot = root; // Store the root reference in the container
        }

        const selectedRowsPerPage = activeTabIndex === 0 ? modelPagination.selectedRowsPerPage : 
        activeTabIndex === 1 ? modelDraftPagination.selectedRowsPerPage : 
        modelArchivePagination.selectedRowsPerPage;

        root.render(
          <PaginatorDropdown
            selectedRowsPerPage={selectedRowsPerPage}
            onRowsPerPageChange={(value) => {
              if (activeTabIndex === 0) { // Assets
                setModelPagination({ currentPage: 0, selectedRowsPerPage: value });
              } else if (activeTabIndex === 1) { // Draft
                setModelDraftPagination({ currentPage: 0, selectedRowsPerPage: value });
              } else if (activeTabIndex === 2) { // Archive
                setModelArchivePagination({ currentPage: 0, selectedRowsPerPage: value });
              }
            }}
          />
        );
    }
  }, [modelPagination.selectedRowsPerPage, modelDraftPagination.selectedRowsPerPage,
    modelArchivePagination.selectedRowsPerPage, activeTab]);
  

  const handleDeleteModelObjectByProductName = async (product_name: string) => {
    try {
       if(activeTab==="Active") {
        const response = await archiveModelObject(product_name);

        if (response?.data) {
          // update redux data after deletion
          const updatedData = seriesData.filter((value) => value.product_name !== product_name);
          dispatch(updateAssetSeries(updatedData));
          showToast(
            "success",
            "Deleted success",
            "Model Object deleted successfully"
          );
        }
      } else if(activeTab==="Draft") {
        const companyIfricId = await getCompanyIfricId();
        if(selectedProduct) {
          const response = await deleteModelDraftByName(companyIfricId, selectedProduct.draft_name);
          if (response?.data.acknowledged) {
            if(drafts.length) {
              // update redux data after deletion
              const updatedData = drafts.filter((value : AssetDraft) => value.draft_name !== selectedProduct.draft_name);
              dispatch(updateModelDraft(updatedData));
            } else {
              dispatch(fetchModelDrafts({ toast }));
            }
            
            showToast(
              "success",
              "Deleted success",
              "Model Draft deleted successfully"
            );
          }
        }
      } else {
        const response = await deleteModelObject(product_name);
        if (response?.data.acknowledged === true) {
          showToast(
            "success",
            "Deleted success",
            "Model Object deleted successfully"
          );
          await fetchArchiveData();
        }
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast("error", "Error", error.response.data.message );
      } else {
        showToast("error", "Error", "Failed to delete model object" );
      }
    } finally {
      dispatch(updateAssetData([]));
    }
  };

  const handleCommonSearch = (value: string) => {
    if(activeTab === "Active"){
      setGlobalFilter(value);
    }else{
      setDraftFilter(value);
    }

    if (value.length === 0) {
      if (activeTab === "Active") {
        setAssetSeriesData(originalModelData);
      } else {
        setModelDraftsData(originalModelDraftsData);
      }
    } else {
      if (activeTab === "Active") {

      const filteredModelAssets = originalModelData.filter(
        (model) =>
          model?.product_name?.toLowerCase().includes(value.toLowerCase()) ||
          model?.type?.toLowerCase().includes(value.toLowerCase()) ||
          model?.properties?.asset_manufacturer_name?.toLowerCase().includes(value.toLowerCase())
      );
      setAssetSeriesData(filteredModelAssets);
    }else if (activeTab === "Draft") {
      const filteredModelAssets = originalModelDraftsData.filter((model) => {
        const productNameData = model?.properties?.product_name;
        const manufacturerData = model?.properties?.asset_manufacturer_name;
    
        const productName = productNameData && typeof productNameData === "object"
          ? Object.values(productNameData).find(entry => entry.default)?.value || ""
          : "";
        const manufacturerName = manufacturerData && typeof manufacturerData === "object"
          ? Object.values(manufacturerData).find(entry => entry.default)?.value || ""
          : "";
    
        return (
          productName.toLowerCase().includes(value.toLowerCase()) ||
          model?.type?.toLowerCase().includes(value.toLowerCase()) ||
          manufacturerName.toLowerCase().includes(value.toLowerCase())
        );
      });
    
      setModelDraftsData(filteredModelAssets);
    }
    }
  };
 
  const filterModelAssets = filterProductModels(
    assetSeriesData,
    selectedFilters,
    activeTab
  );

  const filterDraftModels = filterDraftProducts(
    modelDraftsData,
    draftSelectedFilters,
    activeTab
  );
   
  const certifiedAssets = filterModelAssets.length > 0 ? filterModelAssets.filter(asset => asset?.asset_cert_valid) : [];
  const uncertifiedAssets =filterModelAssets.length > 0 ? filterModelAssets.filter(asset => !asset?.asset_cert_valid) : [];
  const pdtAssets = filterModelAssets.length > 0 ? filterModelAssets.filter(asset => (asset?.modelObject?.isPDT && !asset?.modelObject?.isDPP)) : [];
  const dppAssets = filterModelAssets.length > 0 ? filterModelAssets.filter(asset => (!asset?.modelObject?.isPDT && asset?.modelObject?.isDPP)) : [];
  const bothAssets = filterModelAssets.length > 0 ? filterModelAssets.filter(asset => (asset?.modelObject?.isPDT && asset?.modelObject?.isDPP)) : [];
  const certifiedAssetsPercent = filterModelAssets.length > 0 
  ? (certifiedAssets?.length / filterModelAssets.length) * 100 
  : 0;
  const uncertifiedAssetsPercent = filterModelAssets.length > 0 
  ? (uncertifiedAssets?.length / filterModelAssets.length) * 100 
  : 0;

  const modelTableData = activeOverviewCard.allAssets
    ? filterModelAssets
    : (activeOverviewCard.isPDT && !activeOverviewCard.isDPP)
      ? pdtAssets : (!activeOverviewCard.isPDT && activeOverviewCard.isDPP) ? dppAssets : (activeOverviewCard.isPDT && activeOverviewCard.isDPP) ? bothAssets
      : [];

  const ModelsCount = new Map([
    ["Active", seriesData.length],
    ["Draft", modelDraftsCount],
    ["Archive", archivesCount], 
  ]);

  return (
    <>
      <Toast ref={toast} />
      {/* <FileImportDialog
        visible={isFileImportDialogVisible}
        onHide={() => setIsFileImportDialogVisible(false)}
        accessgroupIndexDb={accessgroupIndexDb?.access_group}
      /> */}
      <Dialog
        header="ERP Mode"
        visible={dailogVisible}
        style={{ width: "70vw" }}
        onHide={() => {
          if (!dailogVisible) return;
          setDailogVisible(false);
        }}
      >
        <ErpSettings />
      </Dialog>

      <div className="asset-series-section">
        <SettingsDialog
          visible={isSettingsDialogVisible}
          setVisible={setIsSettingsDialogVisible}
        />
            <div className="asset_series_content">
            <SeriesHeader 
            assetSeriesCount={ModelsCount.get(activeTab) ?? 0}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            accessgroupIndexDb={accessgroupIndexDb?.access_group}
            onImportOptionSelect={handleImportOptionSelect}
            />
            {activeTab === "Active" &&
            <div   className={`overview-cards-container ${
              showOverviewCards ? "show" : ""
            }`}>
            <OverviewCards
              certifiedAssets = {certifiedAssets?.length}
              certifiedAssetsPercent ={certifiedAssetsPercent?.toFixed(2)}
              uncertifiedAssets ={uncertifiedAssets?.length}
              uncertifiedAssetsPercent ={uncertifiedAssetsPercent?.toFixed(2)}
              totalAssets = {filterModelAssets?.length}
              dppAssets={dppAssets.length}
              pdtAssets={pdtAssets.length}
              bothAssets={bothAssets.length}
              activeOverviewCard={activeOverviewCard}
              setActiveOverviewCard={setActiveOverviewCard}
            />
             </div> 
            }
            {
              activeTab === "Active" &&
              <div
              className={`flex justify-content-center align-items-center ${
                showOverviewCards ? "" : "quick_filter_mt"
              }`}
            >
              <button
                className="flex gap-2 hide-text-container"
                onClick={toggleOverviewCards}
              >
                <p className="hide-text">
                  {showOverviewCards
                    ? t("series:hide_filter")
                    : t("series:show_filter")}
                </p>
                {showOverviewCards ? (
                  <img src="/blue-arrow-down.svg" alt="blue-arrow-down" />
                ) : (
                  <img
                    src="/blue-arrow-down.svg"
                    alt="blue-arrow-down"
                    style={{ transform: "rotate(180deg)" }}
                  />
                )}
              </button>
            </div>
              }
              {activeTab==="Active" && 
            <SeriesCardHeader
              globalFilterValue={globalFilterValue}
              onFilter={(e: React.ChangeEvent<HTMLInputElement>) =>
                handleCommonSearch(e.target.value)
              }
              selectedFilters={selectedFilters}
              setSelectedFilters={setSelectedFilters}
              activeTab={activeTab}
              assetData={seriesData}
              selectedGroupOption={selectedGroupOption}
              setSelectedGroupOption={setSelectedGroupOption}
              groupOptions={groupOptions}
              enableReordering={enableReordering}
              setEnableReordering={setEnableReordering}
            />
               }
               {activeTab==="Draft" && 
                <ModelDraftHeader
                globalFilterValue={draftFilterValue}
                onFilter={(e: React.ChangeEvent<HTMLInputElement>) =>
                  handleCommonSearch(e.target.value)
                }
                selectedFilters={draftSelectedFilters}
                setSelectedFilters={setDraftSelectedFilters}
                activeTab={activeTab}
                assetData={modelDraftsData}
                selectedGroupOption={selectedDraftGroupOption}
                setSelectedGroupOption={setSelectedDraftGroupOption}
                groupOptions={groupOptions}
                enableDraftReordering={enableDraftReordering}
                setEnableDraftReordering={setEnableDraftReordering}
              />
                }
            <div
             className={`${showOverviewCards ? "model-table-container-hide":"model-table-container-show"}`}
            >
            <div style={{height: "100%", width: "100%"}}>
              {/* {!loaded || isLoading ? (
                <div className="model-table-loader">
                  <LoadingScreen/>
                  </div>
              ) : filterModelAssets.length >= 0 && ( */}
                <>
                {activeTab === "Active" && 
             <ModelTable
              currentPage={modelPagination.currentPage}
              selectedRowsPerPage={modelPagination.selectedRowsPerPage}
              enableReordering={enableReordering}
              selectedAssets={selectedAssets}
              setSelectedAssets={setSelectedAssets}
              handleSelect={handleSelect}
              loaded={loaded}
              setShowSelectedAsset={setShowSelectedAsset}
              setSelectedProduct={setSelectedProduct}
              selectedProduct={selectedProduct}
              cm={cm}
              selectedGroupOption={selectedGroupOption}
              t={t}
              assetIdBodyTemplate={assetIdBodyTemplate}
              assetsData={modelTableData}
              activeTab="Active"
              actionItemsTemplate={actionItemsTemplate}
              accessgroupIndexDb={accessgroupIndexDb}
              handleDeleteModelObject={handleDeleteModelObjectByProductName}
              onPage={onPage}
              toast={toast}
              showOverviewCards={showOverviewCards}
              paginatorDropdown={
                <PaginatorDropdown
                  selectedRowsPerPage={ modelPagination.selectedRowsPerPage}
                  onRowsPerPageChange={(value) => {
                    setModelPagination((prev) => ({ ...prev, selectedRowsPerPage: value }));
                  }}
                />
              }
              seriesDataLength = {seriesData.length}
            />
             }
             { activeTab === "Draft" && 
             <DraftsTable
              currentPage={modelDraftPagination.currentPage}
              selectedRowsPerPage={modelDraftPagination.selectedRowsPerPage}
              enableDraftReordering={enableDraftReordering}
              selectedAssets={selectedAssets}
              setSelectedAssets={setSelectedAssets}
              handleSelect={handleSelect}
              setShowSelectedAsset={setShowSelectedAsset}
              setSelectedProduct={setSelectedProduct}
              selectedProduct={selectedProduct}
              cm={cm}
              selectedGroupOption={selectedDraftGroupOption}
              t={t}
              assetIdBodyTemplate={assetIdBodyTemplate}
              assetsData={filterDraftModels}
              activeTab="Draft"
              actionItemsTemplate={actionItemsTemplate}
              accessgroupIndexDb={accessgroupIndexDb}
              handleDeleteModelObject={handleDeleteModelObjectByProductName}
              onPage={onPage}
              toast={toast}
              paginatorDropdown={
                <PaginatorDropdown
                  selectedRowsPerPage={ modelDraftPagination.selectedRowsPerPage}
                  onRowsPerPageChange={(value) => {
                    setModelDraftPagination((prev) => ({ ...prev, selectedRowsPerPage: value }));
                  }}
                />
              }
              draftsDataLength = {ModelsCount.get(activeTab) ?? 0}
              isLoading={isLoading}
            />
             }
              {
              activeTab === "Archive" &&
              <ArchiveTable
              activeTab={activeTab}
              archiveData={archiveData}
              paginatorDropdown={
                <PaginatorDropdown
                  selectedRowsPerPage={ modelArchivePagination.selectedRowsPerPage}
                  onRowsPerPageChange={(value) => {
                      setModelArchivePagination((prev) => ({ ...prev, selectedRowsPerPage: value }));
                  }}
                />
              }
             onPage={onPage}
             currentPage={modelArchivePagination.currentPage}
             selectedRowsPerPage={modelArchivePagination.selectedRowsPerPage}
             accessgroupIndexDb={accessgroupIndexDb}
             handleDeleteModelObject={handleDeleteModelObjectByProductName}
             toast={toast}
             archiveDataLength = {ModelsCount.get(activeTab) ?? 0}
             fetchArchiveData={fetchArchiveData}
             isLoading = {isLoading}
              />
             } 
            </>
              {/* )} */}
            </div>
            </div>
      </div>
      </div>
      <AssetSeriesNavigationTour>
       </AssetSeriesNavigationTour>
    </>
  );
};

export async function getStaticProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        "header",
        "overview",
        "placeholder",
        "asset",
        "series",
        "navigation",
        "settings","ui-guide-custom-tooltip"
      ])),
    },
  };
}
export default AssetSeries;
