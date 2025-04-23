//
// Copyright (c) 2024 IB Systems GmbH
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//   http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

import React, {
  useState,
  useEffect,
  useRef,
  CSSProperties,
  useCallback,
} from "react";
import { useRouter } from "next/router";
import axios, { AxiosError } from "axios";
import AssetDetailsCard from "../components/assetOverview/asset-view";
import { Toast, ToastMessage } from "primereact/toast";
import { ContextMenu } from "primereact/contextmenu";
import { Asset, AssetDraft } from "@/interfaces/assetTypes";
import {
  fetchAssets,
  prefixJsonKeys,
  postJsonData,
  importExcelFile,
  importCsvFile,
  getCompanyIfricId,
  fetchArchiveData,
  fetchQrCodeByLevel
} from "@/utility/asset";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import QRCodeDialog from "@/components/qrcode-dialog";
import { FiCopy, FiEdit3 } from "react-icons/fi";
import { RiDeleteBinLine } from "react-icons/ri";
import Sidebar from "@/components/sidebar";
import Navbar from "@/components/navbar";
import OverviewHeader from "@/components/assetOverview/overview-header";
import { checkboxContainer, copyToClipboard, filterAssets } from "@/utility/products-table";
import AssetTable from "@/components/assetOverview/asset-table";
import TableHeader from "@/components/tableHeaders/table-header";
import FileImportDialog from "@/components/import-asset/file-mode";
import { fetchTemplates } from "@/redux/templates/templatesSlice";
import { AppDispatch, RootState, store } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";
import "../styles/asset-overview.css";
import { getAccessGroup } from "@/utility/indexed-db";
import { fetchAssetDraftsByCompanyIfricId, generateQrCode } from "@/utility/form-util";
import SettingsDialog from "@/components/settings/settings-dialog";
import ErpSettings from "@/components/settings/erp-settings";
import { Dialog } from 'primereact/dialog';
// import { getCompanyModelObject, deleteModelObject, fetchQrCodeById, deleteSelectedAsset, deleteSelectedModels, normalizeAssetData } from "@/utility/asset";
import { AssetOverviewTour } from "@/components/ui-navigation-guide/asset-overview-tour"
import LoadingScreen from "@/components/loader/block-ui-loader";
import OverviewCards from "@/components/assetOverview/overview-cards";
import { fetchAssetSeriesAsync, selectAssetSeries, updateAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
// import { fetchModelByProductName } from "@/utility/asset-series";
import DraftsTable from "@/components/assetOverview/drafts-table";
import { fetchDrafts, updateAssetDraft } from "@/redux/draft/assetDraftByCompanyIfricId";
import QrBulkDialog from "@/components/assetOverview/qrBulk-dialog";
import ProductsDraftTableHeader from "@/components/tableHeaders/asset-draft-header";
import { FilterMatchMode } from "primereact/api";
import PaginatorDropdown from "@/components/assetOverview/paginator-dropdown";
import { createRoot } from "react-dom/client"; 
import { fetchAssetsRedux } from "@/redux/asset/assetsSlice";
import ArchiveTable from "@/components/assetOverview/archive-table";
import { createStyledQrCode, fetchGlobalQrCodeMetadata, fetchQrCodeImage, fetchQrCodeMetadata, generateStyledQrCodeBlob, getAssetQrUrl } from "@/utility/qrCodes";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;
const environment = process.env.NEXT_PUBLIC_ENVIRONMENT;
const context = process.env.CONTEXT;
type ExpandValue = {
  [key: string]: boolean;
};
type Model = {
  type: string;
};

const AssetOverView: React.FC = () => {
  const { drafts, status } = useSelector((state: RootState) => state.assetDrafts);
  const seriesData = useSelector(selectAssetSeries);
  const assetData = useSelector((state: RootState) => state.assetsSlice.assets);
  const [assets, setAssets] = useState<Asset[]>(assetData);
  const [selectedAssets, setSelectedAssets] = useState<Asset[]>([])
  const [selectedProduct, setSelectedProduct] = useState<(Asset & AssetDraft) | null>(null);
  const [assetPagination, setAssetPagination] = useState({
    currentPage: 0,
    selectedRowsPerPage: "10",
  });  
  const [draftPagination, setDraftPagination] = useState({
    currentPage: 0,
    selectedRowsPerPage: "10",
  });
  const [archivePagination, setArchivePagination] = useState({
    currentPage: 0,
    selectedRowsPerPage: "10"
  })
  const [assetCount, setAssetCount] = useState(assetData.length);
  const [showExtraCard, setShowExtraCard] = useState<boolean>(false);
  const [draftFilterValue, setDraftFilter]= useState("");
  const [qrCodeLink, setQrCodeLink] = useState<string | null>(null);
  const [isDialogVisible, setIsDialogVisible] = useState<boolean>(false);
  const [expandValue, setExpandValue] = useState<ExpandValue>({});
  const [enableReordering, setEnableReordering] = useState<boolean>(false);
  const [enableDraftReordering, setEnableDraftReordering] = useState<boolean>(false);
  const [isBlue, setIsBlue] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({});
  const [selectedGroupOption, setSelectedGroupOption] = useState(null);
  const [draftSelectedFilters, setDraftselectedFilters] = useState({})
	const [draftSelectedGroupOption, setDraftSelectedGroupOption]=useState(null)
  const [originalQRCode, setOriginalQRCode] = useState<string | null>(null);
  const [groupOptions, setGroupOptions] = useState([
    { label: "Product Type", value: "type" },
    { label: "Brand", value: "eclass:brand" },
  ]);
  const [isFileImportDialogVisible, setIsFileImportDialogVisible] =
    useState(false);
  const [accessgroupIndexDb, setAccessgroupIndexedDb] = useState<any>(null);
  const [isS3image, setS3Image] = useState(false);
  const [assetDataId, setAssetDataId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [originalAssets, setOriginalAssets] = useState<Asset[]>(assetData);
  const [isSettingsDialogVisible, setIsSettingsDialogVisible] = useState(false);
  const [erpVisible, setERPVisible] = useState(false);
  const [dailogVisible, setDailogVisible] = useState(false);
  const [activeTab, setActiveTab] = useState("Assets");
  const encodedProductName = selectedProduct ? encodeURIComponent(selectedProduct?.product_name) : "";
  const [isAssetLoading, setIsAssetLoading] = useState(false);
  const [isQrLoading, setIsQrLoading] = useState(false);
  const [initialFetchDone, setInitialFetchDone] = useState(false);
  const [qrBulkDialog, setQrBulkDialog] = useState(false)
  const [activeOverviewCard, setActiveOverviewCard] = useState({
    "allAssets": true,
    "certifiedAssets": false,
    "uncertifiedAssets": false
  });
  const [assetDraftsCount, setAssetDraftsCount] = useState(drafts?.length);
  const [assetDraftsData, setAssetDraftsData] = useState<any[]>(drafts);
  const [originalAssetDraftsData, setOriginalAssetDraftsData] = useState<any[]>(drafts);
  const [showOverviewCards, setShowOverviewCards] = useState(true);
  const [globalFilterData, setGlobalFilterData] = useState('');
  const [paginatorContainer, setPaginatorContainer] = useState(null);
  const [filters, setFilters] = useState({
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
    product_name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    type: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
    brand: { value: null, matchMode: FilterMatchMode.CONTAINS },
    id: { value: null, matchMode: FilterMatchMode.CONTAINS },
    batch_number: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
    created: { value: null, matchMode: FilterMatchMode.EQUALS },
    certificate: { value: null, matchMode: FilterMatchMode.EQUALS },
  });
  const toast = useRef<Toast>(null);
  const cm = useRef<any>(null);
  const draftcm = useRef<any>(null);
  const qrCodeDialogRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const dataTableCardWidth = showExtraCard ? "70%" : "100%";
  const { t } = useTranslation(["overview", "placeholder"]);
  const dispatch = useDispatch<AppDispatch>();
  const dataTableStyle: CSSProperties = {
    height: "100%"
  };
  const [isDataFetched, setIsDataFetched] = useState<boolean>(false);
  const [archiveData, setArchiveData] = useState([]);
  const [archivesCount, setArchivesCount] = useState(0);
  const isAssetSeriesPresent = useSelector((state: RootState) => state.assetSeries.isDataPresent);
  const isAssetPresent = useSelector((state: RootState) => state.assetsSlice.isDataPresent);
  const tabNames = ["Assets", "Draft", "Archive"];
  const activeTabIndex = tabNames.indexOf(activeTab);
  const dropdownOptions =[
    {label: "All Products", value: "All Products"},
    {label: "Unique Serial Number Products", value: "Batch with Serial Number"},
    {label: "Unique Batch Group Products", value: "Batch with Group"},
    {label: "Unique Batch number Products ", value: "Batch without Serial Number"}
  ]
  const [filterBatches, setFilterBatches] = useState(dropdownOptions[0].label);


  console.log("assetData here is", assetData);
  

  useEffect(() => {
    const fetchAccessGroup = async () => {
      try {
        const data = await getAccessGroup();
        setAccessgroupIndexedDb(data);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response) {
          showToast("error", "Error", error.response.data.message);
        } else {
          showToast("error", "Error", "Failed to fetch access group data");
        }
      }
    };

    fetchAccessGroup();
  }, []);

  const fetchArchivedData = async() =>{
    if(activeTab === "Archive") {
      setIsLoading(true);
      const response = await fetchArchiveData();
      setArchiveData(response.reverse())  
      setArchivesCount(response && response?.length)
      setIsLoading(false);
    }
  }
 
  useEffect(()=>{
    fetchArchivedData();
  },[activeTab])

  const toggleOverviewCards = () => {
    setShowOverviewCards((prev) => !prev);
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
      case "BulkQR":
        setQrBulkDialog(true)
       break;
        case "Certificate":
        router.push("/certificates");
      default:
        console.error("Unknown import option");
    }
  };

  const onPage = (event) => {
    if (activeTab === "Assets") {
      setAssetPagination((prev) => ({
        ...prev,
        currentPage: event.first / event.rows
      }));
    } else if (activeTab === "Draft") {
      setDraftPagination((prev) => ({
        ...prev,
        currentPage: event.first / event.rows
      }));
    }else if(activeTab === "Archive"){
      setArchivePagination((prev) => ({
        ...prev,
        currentPage: event.first / event.rows
      }));
    }
  }

  const fetchDraftAssets = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetchAssetDraftsByCompanyIfricId(BACKEND_API_URL, toast);
      if(response) {
        setAssetDraftsData(response.reverse());
        setOriginalAssetDraftsData(response.reverse());
        setAssetDraftsCount(response.length || 0);
        dispatch(updateAssetDraft(response.reverse()));
      }
    } catch (error) {
    } finally {
      setInitialFetchDone(true);
      setIsLoading(false);
    }
  };

  const onGlobalFilterChange = (e) => {
    const value = e.target.value;
    let _filters = { ...filters };

    _filters['global'].value = value;

    setFilters(_filters);
    setGlobalFilterData(value);
};

const handleRefresh = ()=>{
  setIsAssetLoading(true);
  dispatch(fetchAssetsRedux()).unwrap()
  .then(() => {
    setIsAssetLoading(false);
  }).catch(() => {
    setIsAssetLoading(false);
  });
 }

  const handleCommonSearch = (value: string) => {
    if (activeTab === "Draft") {
      setDraftFilter(value);
    }

    if (value.length === 0) {
      if (activeTab === "Draft") {
        setAssetDraftsData(originalAssetDraftsData);
      }
    } else {
      const filteredDraftsAssets = originalAssetDraftsData.filter((draft) => {
        return (
          (typeof draft?.properties?.product_name === "string" &&
            draft?.properties?.product_name
              .toLowerCase()
              .includes(value.toLowerCase())) ||
          (typeof draft?.properties?.asset_category === "string" &&
            draft?.properties?.asset_category
              .toLowerCase()
              .includes(value.toLowerCase())) ||
          (typeof draft?.properties?.asset_serial_number === "string" &&
            draft?.properties?.asset_serial_number
              .toLowerCase()
              .includes(value.toLowerCase())) ||
          (typeof draft?.properties?.asset_manufacturer_name === "string" &&
            draft?.properties?.asset_manufacturer_name
              .toLowerCase()
              .includes(value.toLowerCase())) ||
          (typeof draft?.properties["eclass:brand"] === "string" &&
            draft?.properties["eclass:brand"]
              .toLowerCase()
              .includes(value.toLowerCase())) ||
          (typeof draft?.created_at === "string" &&
            draft?.created_at.toLowerCase().includes(value.toLowerCase())) ||
          (typeof draft?.properties?.batch_number === "string" &&
            draft?.properties?.batch_number
              .toLowerCase()
              .includes(value.toLowerCase()))
        );
      });
      setAssetDraftsData(filteredDraftsAssets);
    }
  };


  useEffect(() => {
    try {
      const storedAssetPaginatorValue = localStorage.getItem("assetpaginatorValue");
      const storedDraftPaginatorValue= localStorage.getItem("draftpaginatorValue");
      const storedArchivePaginatorValue = localStorage.getItem("archivepaginatorValue");

      if (storedAssetPaginatorValue) {
        setAssetPagination((prev) => ({
          ...prev,
          selectedRowsPerPage: storedAssetPaginatorValue
        }));
      }else if(storedDraftPaginatorValue){
        setDraftPagination((prev) => ({
          ...prev,
          selectedRowsPerPage: storedDraftPaginatorValue
        }));
      }else if(storedArchivePaginatorValue){
      setArchivePagination((prev) => ({
        ...prev,
        selectedRowsPerPage: storedArchivePaginatorValue
      }))
    }
      
      //this fetch is needed otherwise serch wont work
      if(assetData.length === 0 && isAssetPresent){
        setIsAssetLoading(true);
        dispatch(fetchAssetsRedux()).unwrap()
        .then(() => {
          setIsAssetLoading(false);
          setInitialFetchDone(true);
        }).catch(() => {
          setIsAssetLoading(false);
          setInitialFetchDone(true);
        });
      }

      if(seriesData.length === 0 && isAssetSeriesPresent){
        dispatch(fetchAssetSeriesAsync()); // fetch data if it is not present in model redux.
      }
      
      if(drafts.length === 0 && !initialFetchDone){
        fetchDraftAssets();
      }
    } catch (error) {
      setIsAssetLoading(false)
      setInitialFetchDone(true)
      if (axios.isAxiosError(error) && error.response) {
        showToast("error", "Error", error.response.data.message);
      } else {
        showToast("error", "Error", "Failed to fetch assets");
      }
    }
  }, [assetData]);


 
  useEffect(() => {
    localStorage.setItem("assetpaginatorValue", String(assetPagination.selectedRowsPerPage));
    localStorage.setItem("draftpaginatorValue", String(draftPagination.selectedRowsPerPage));
    localStorage.setItem("archivepaginatorValue", String(archivePagination.selectedRowsPerPage))
  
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

        const selectedRowsPerPage = activeTabIndex === 0 ? assetPagination.selectedRowsPerPage : 
        activeTabIndex === 1 ? draftPagination.selectedRowsPerPage : 
        archivePagination.selectedRowsPerPage;

        root.render(
          <PaginatorDropdown
            selectedRowsPerPage={selectedRowsPerPage}
            onRowsPerPageChange={(value) => {
              if (activeTabIndex === 0) { // Assets
                setAssetPagination({ currentPage: 0, selectedRowsPerPage: value });
              } else if (activeTabIndex === 1) { // Draft
                setDraftPagination({ currentPage: 0, selectedRowsPerPage: value });
              } else if (activeTabIndex === 2) { // Archive
                setArchivePagination({ currentPage: 0, selectedRowsPerPage: value });
              }
            }}
          />
        );
    }
  }, [assetPagination.selectedRowsPerPage, draftPagination.selectedRowsPerPage,archivePagination.selectedRowsPerPage,activeTab ]);

  

  useEffect(() => {
    setAssetDraftsData(drafts);
    setOriginalAssetDraftsData(drafts);
    setAssetDraftsCount(drafts?.length);
  }, [drafts]);

  useEffect(() => {
    if(assetData.length) {
      setAssets(assetData);
      setAssetCount(assetData.length);
      setIsAssetLoading(false);
    }

    if(assetData.length === 0 && !isAssetPresent) {
      setAssets([]);
      setAssetCount(0);
      setIsAssetLoading(false);
    }
  }, [assetData]);


  const toggleColor = () => {
    setIsBlue(!isBlue);
  };

  const handleSelect = (rowData: Asset) => {
    setShowExtraCard(true);
    setSelectedProduct(rowData);
  };

  const fetchQRCode = async (assetId: string, productName?: string, accessgroupIndexDb?: any) => {
    try {
      setIsQrLoading(true);
      
      if (!assetId || !accessgroupIndexDb?.company_ifric_id) {
        setIsQrLoading(false);
        return;
      }
      
      const assetQrUrl = getAssetQrUrl(assetId);

      if (productName) {
        const metadata = await fetchQrCodeMetadata(productName, accessgroupIndexDb.company_ifric_id);
        
        if (metadata) {
          try {
            const QRCodeStyling = (await import("qr-code-styling")).default;
            const styleOptions:any = {
              dotsColor: metadata.ifric_watermark && metadata.brand_accent_color 
                ? metadata.brand_accent_color 
                : (metadata.styling_properties?.dotsColor || "#000000"),
              backgroundColor: metadata.styling_properties?.backgroundColor ,
              markerBorderColor: metadata.styling_properties?.markerBorderColor,
              markerCenterColor: metadata.styling_properties?.markerCenterColor ,
              style: metadata.styling_properties?.style || "square",
              logoImage:metadata.company_logo
            };
            
            if (metadata.ifric_watermark === true && metadata.company_logo) {
              styleOptions.logoImage = `/api/proxy-image?url=${encodeURIComponent(metadata.company_logo)}`;
            }
            
            const blob = await createStyledQrCode(
              QRCodeStyling, 
              metadata.qrContent || assetQrUrl, 
              styleOptions
            );
            
            if (blob) {
              const imageUrl = URL.createObjectURL(await blob.getRawData("png"));
              setOriginalQRCode(imageUrl);
              setQrCodeLink(metadata.qrContent || assetQrUrl);
              setIsQrLoading(false);
              return;
            }
          } catch (qrLibError) {
            setIsQrLoading(false);
            console.error("Error generating QR with product styling:", qrLibError);
          }
        }
      }
      
      const globalMetadata = await fetchGlobalQrCodeMetadata("global", accessgroupIndexDb.company_ifric_id);
      
      if (globalMetadata) {
        try {
          const QRCodeStyling = (await import("qr-code-styling")).default;
          
          const styleOptions:any = {
            dotsColor: globalMetadata.ifric_watermark && globalMetadata.brand_accent_color 
                ? globalMetadata.brand_accent_color 
                : (globalMetadata.styling_properties?.dotsColor || "#000000"),
            backgroundColor: globalMetadata.styling_properties?.backgroundColor || "#FFFFFF",
            markerBorderColor: globalMetadata.styling_properties?.markerBorderColor || "#000000",
            markerCenterColor: globalMetadata.styling_properties?.markerCenterColor || "#000000",
            style: globalMetadata.styling_properties?.style ,
            logoImage:globalMetadata.company_logo

          };
          
         
          
          if (globalMetadata.ifric_watermark === true && globalMetadata.company_logo) {
            styleOptions.logoImage = `/api/proxy-image?url=${encodeURIComponent(globalMetadata.company_logo)}`;
          }
          
          const blob = await createStyledQrCode(QRCodeStyling, assetQrUrl, styleOptions);
          
          if (blob) {
            const imageUrl = URL.createObjectURL(await blob.getRawData("png"));
            setOriginalQRCode(imageUrl);
           
            setQrCodeLink(assetQrUrl);
            setIsQrLoading(false);
            return;
          }
        } catch (qrLibError) {
          console.error("Error generating QR with global styling:", qrLibError);
        }
      }
      
      // If both styling attempts fail, generate a default QR code
      try {
        const QRCodeStyling = (await import("qr-code-styling")).default;
        const qrCodeInstance = new QRCodeStyling({
          width: 300,
          height: 300,
          data: assetQrUrl,
          image: "/industryFusion_icon-removebg-preview.png",
          dotsOptions: {
            color: "#000000",
            type: "square",
          },
          backgroundOptions: {
            color: "#FFFFFF",
          },
          cornersSquareOptions: {
            color: "#000000",
          },
          cornersDotOptions: {
            color: "#000000",
          },
          imageOptions: {
            crossOrigin: "anonymous",
          },
        });
        
        const blob = await qrCodeInstance.getRawData("png");
        const imageUrl = URL.createObjectURL(blob);
        setOriginalQRCode(imageUrl);
        setQrCodeLink(assetQrUrl);
      } catch (error) {
        console.error("Final fallback QR generation failed:", error);
      }
      
      setIsQrLoading(false);
    } catch (error) {
      console.error("fetchQRCode error:", error);
      setIsQrLoading(false);
      if (axios.isAxiosError(error) && error.response) {
        showToast("error", "Error", error.response.data.message);
      } else {
        showToast("error", "Error", "Failed to generate QR code");
      }
    }
  };


  const assetIdBodyTemplate = (rowData: any) => {
    const key = expandValue[rowData?.id] || false;
    const formatId = (id: string) => {
      if (!id) return '';
      if (key) return id;

      const prefix = id.slice(10, 17);
      const lastSix = id.slice(-6);
      return (
        <span >
          <span className="id-prefix">{prefix}</span>
          <span className="id-dots">....</span>
          <span className="id-suffix">{lastSix}</span>
        </span>
      );
    };
    return (
      <div >
        <div
          className="flex gap-1 justify-content-left align-items-center ">
          <p className="tr-text-grey">{formatId(rowData.id)}</p>
          <button
            onClick={() => copyToClipboard(rowData?.id, toast || "")}
            className="transparent-btn"
          >
            <img src="/menu-model/copy-icon.svg" alt="Copy" width={16} height={16} />
          </button>
        </div>
      </div>
    );
  };
  const qrCodeTemplate = (rowData: Asset) => {
    const handleQrCodeClick = () => {
      setAssetDataId(rowData?.id);
      fetchQRCode(rowData?.id, rowData?.product_name,accessgroupIndexDb); 
      setIsDialogVisible(true);
    };

    return (
      <button onClick={handleQrCodeClick} className="transparent-btn">
        {rowData.asset_cert_valid ?
          <img src="/qr-code-certified.svg" alt="qr-icon" style={{ cursor: "pointer" }} />
          : <img src="/qr-code-2.svg" alt="qr-icon" style={{ cursor: "pointer" }} />}
      </button>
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


  const sortedDraftAssetsData = [...assetDraftsData].sort((a: Model, b: Model) => {
  const dateA = new Date(a?.created_at ?? 0).getTime();
  const dateB = new Date(b?.created_at ?? 0).getTime();
  return dateB - dateA;
  });

  const filterAssetsData: Asset[] = filterAssets(assets, selectedFilters, activeTab);
  const certifiedAssets = filterAssetsData.length > 0 ? filterAssetsData.filter(asset => asset?.asset_cert_valid) : [];
  const uncertifiedAssets = filterAssetsData.length > 0 ? filterAssetsData.filter(asset => !asset?.asset_cert_valid) : [];
  const certifiedAssetsPercent = filterAssetsData.length > 0
    ? (certifiedAssets?.length / filterAssetsData.length) * 100
    : 0;
  const uncertifiedAssetsPercent = filterAssetsData.length > 0
    ? (uncertifiedAssets?.length / filterAssetsData.length) * 100
    : 0;

  const assetTableData = activeOverviewCard.allAssets
    ? filterAssetsData
    : activeOverviewCard.certifiedAssets
      ? certifiedAssets
      : uncertifiedAssets;

  const filterDraftAssets = filterAssets(
    sortedDraftAssetsData,
    draftSelectedFilters,
    activeTab
  );

  const saveToS3 = async () => {
    if (BACKEND_API_URL) {
      const qrCodeResult = await generateQrCode(
        assetDataId,
        BACKEND_API_URL,
        toast
      );

      if (qrCodeResult && qrCodeResult.url) {
        setOriginalQRCode(qrCodeResult.url);
        setS3Image(true);
        showToast(
          "success",
          "success",
          "QR code generated and uploaded successfully"
        );
      } else {
        // Handle cases where qrCodeResult is null or doesn't have a url
        showToast("error", "Error", "Failed to generate or upload QR code");
      }
    }
  };

  const assetCounts = new Map([
    ["Assets", assetCount],
    ["Draft", assetDraftsCount],
    ["Archive", archivesCount], 
  ]);

  return (
    <>
    <div className="container">
      <Toast ref={toast} />
      <FileImportDialog
        visible={isFileImportDialogVisible}
        onHide={() => setIsFileImportDialogVisible(false)}
        accessgroupIndexDb={accessgroupIndexDb?.access_group}
      />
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
      <SettingsDialog
        visible={isSettingsDialogVisible}
        setVisible={setIsSettingsDialogVisible}
      />
      <div className="flex">
        <Sidebar />
        <div className="main_content_wrapper">
          <div className="navbar_wrapper">
            <Navbar
              navHeader={t("overview:top_header_text")}
            />
          </div>
          <div className="asset_overview_content">  
            <OverviewHeader
              assetCount={ assetCounts.get(activeTab) ?? 0 }
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onImportOptionSelect={handleImportOptionSelect}
              accessgroupIndexDb={accessgroupIndexDb?.access_group}
            />
            {activeTab === "Assets" && (
              <div
                className={`overview-cards-container ${
                  showOverviewCards ? "show" : ""
                }`}
              >
                <OverviewCards
                  certifiedAssets={certifiedAssets?.length}
                  certifiedAssetsPercent={certifiedAssetsPercent?.toFixed(2)}
                  uncertifiedAssets={uncertifiedAssets?.length}
                  uncertifiedAssetsPercent={uncertifiedAssetsPercent?.toFixed(
                    2
                  )}
                  totalAssets={filterAssetsData?.length}
                  activeOverviewCard={activeOverviewCard}
                  setActiveOverviewCard={setActiveOverviewCard}
                />
              </div>
            )}
            {activeTab === "Assets" && (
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
                      ? t("overview:hide_filter")
                      : t("overview:show_filter")}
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
            )}
            {activeTab === "Assets" && (
              <TableHeader
                enableReordering={enableReordering}
                setEnableReordering={setEnableReordering}
                selectedGroupOption={selectedGroupOption}
                setSelectedGroupOption={setSelectedGroupOption}
                globalFilterValue={globalFilterData}
                onFilter={onGlobalFilterChange}
                selectedFilters={selectedFilters}
                setSelectedFilters={setSelectedFilters}
                groupOptions={groupOptions}
                tableData={
                  activeTab === "Assets" ? assets : sortedDraftAssetsData
                }
                activeTab={activeTab}
                handleRefresh={handleRefresh}
                setFilterBatches={setFilterBatches}
                filterBatches={filterBatches}
                dropdownOptions={dropdownOptions}
              />
            )}
            {activeTab === "Draft" && (
              <ProductsDraftTableHeader
                selectedGroupOption={draftSelectedGroupOption}
                setSelectedGroupOption={setDraftSelectedGroupOption}
                globalFilterValue={draftFilterValue}
                onFilter={(e: React.ChangeEvent<HTMLInputElement>) =>
                  handleCommonSearch(e.target.value)
                }
                selectedFilters={draftSelectedFilters}
                setSelectedFilters={setDraftselectedFilters}
                groupOptions={groupOptions}
                tableData={sortedDraftAssetsData}
                activeTab={activeTab}
                enableDraftReordering={enableDraftReordering}
                setEnableDraftReordering={setEnableDraftReordering}
              />
            )}
            <div className={`${showOverviewCards ? "asset-table-container-hide":"asset-table-container-show"}`}>
              <div style={{ ...dataTableStyle, width: dataTableCardWidth }}>
                {isAssetLoading ||
                isLoading ||
                (!initialFetchDone && !assets?.length) ? (
                  <div className="asset-table-loader">
                    <LoadingScreen />
                  </div>
                ) : (
                  <>
                    {activeTab === "Assets" && (
                      <AssetTable
                        currentPage={assetPagination.currentPage}
                        selectedRowsPerPage={assetPagination.selectedRowsPerPage}
                        enableReordering={enableReordering}
                        filterAssetsData={filterAssetsData}
                        selectedAssets={selectedAssets}
                        setSelectedAssets={setSelectedAssets}
                        handleSelect={handleSelect}
                        setSelectedProduct={setSelectedProduct}
                        selectedProduct={selectedProduct}
                        cm={cm}
                        selectedGroupOption={selectedGroupOption}
                        t={t}
                        qrCodeTemplate={qrCodeTemplate}
                        toggleColor={toggleColor}
                        isBlue={isBlue}
                        assetIdBodyTemplate={assetIdBodyTemplate}
                        assetsData={assetTableData}
                        activeTab={activeTab}
                        onPage={onPage}
                        showOverviewCards={showOverviewCards}
                        filters={filters}
                        paginatorDropdown={
                          <PaginatorDropdown
                            selectedRowsPerPage={ assetPagination.selectedRowsPerPage}
                            onRowsPerPageChange={(value) => {
                                setAssetPagination((prev) => ({ ...prev, selectedRowsPerPage: value }));
                            }}
                          />
                        }
                        seriesDataLength = {seriesData.length}
                        assetDataLength = {assetCount}
                        accessgroupIndexDb={accessgroupIndexDb}
                        setIsAssetLoading={setIsAssetLoading}
                        setQrBulkDialog={setQrBulkDialog}
                        filterBatches={filterBatches}
                      />
                    )}
                    {activeTab === "Draft" && (
                      <DraftsTable
                        currentPage={draftPagination.currentPage}
                        selectedRowsPerPage={draftPagination.selectedRowsPerPage}
                        enableDraftReordering={enableDraftReordering}
                        handleSelect={handleSelect}
                        setSelectedProduct={setSelectedProduct}
                        selectedProduct={selectedProduct}
                        cm={cm}
                        selectedGroupOption={draftSelectedGroupOption}
                        t={t}
                        qrCodeTemplate={qrCodeTemplate}
                        toggleColor={toggleColor}
                        isBlue={isBlue}
                        assetIdBodyTemplate={assetIdBodyTemplate}
                        draftData={filterDraftAssets}
                        activeTab={activeTab}
                         onPage={onPage}
                        accessgroupIndexDb={accessgroupIndexDb}
                        paginatorDropdown={
                          <PaginatorDropdown
                            selectedRowsPerPage={ draftPagination.selectedRowsPerPage}
                            onRowsPerPageChange={(value) => {
                              setDraftPagination((prev) => ({ ...prev, selectedRowsPerPage: value }));
                            }}
                          />
                        }
                        draftsDataLength = {assetCounts.get(activeTab) ?? 0}
                        fetchDraftAssets={fetchDraftAssets}
                      />
                    )}
                    {activeTab === "Archive" && (
                      <ArchiveTable 
                      currentPage={archivePagination.currentPage}
                      selectedRowsPerPage={archivePagination.selectedRowsPerPage}
                      archiveData={archiveData}
                      activeTab ={activeTab}
                      qrCodeTemplate={qrCodeTemplate}
                      assetIdBodyTemplate={assetIdBodyTemplate}
                      accessgroupIndexDb={accessgroupIndexDb}
                      fetchArchivedData={fetchArchivedData}
                      paginatorDropdown={
                        <PaginatorDropdown
                          selectedRowsPerPage={ archivePagination.selectedRowsPerPage}
                          onRowsPerPageChange={(value) => {
                              setArchivePagination((prev) => ({ ...prev, selectedRowsPerPage: value }));
                          }}
                        />
                      }
                      onPage={onPage}
                      archiveDataLength = {assetCounts.get(activeTab) ?? 0}
                      />
                    )}
                  </>
                )}
              </div>
              {showExtraCard && (
                <div style={{ width: "40%" }}>
                  <AssetDetailsCard
                    asset={
                      activeTab == "Assets"
                        ? selectedProduct?.id
                        : selectedProduct?._id
                    }
                    setShowExtraCard={setShowExtraCard}
                    activeTab={activeTab}
                  />
                </div>
              )}
            </div>
            <QRCodeDialog
              qrCodeLink={qrCodeLink}
              dialogProp={isDialogVisible}
              setDialogProp={setIsDialogVisible}
              qrCodeDialogRef={qrCodeDialogRef}
              isS3image={isS3image}
              originalQRCode={originalQRCode}
              saveToS3={saveToS3}
              assetDataId={assetDataId}
              isQrLoading={isQrLoading}
              accessgroupIndexDb={accessgroupIndexDb}
              productName={assets.find(asset => asset.id === assetDataId)?.product_name}
            />
            {qrBulkDialog && (
              <QrBulkDialog
                qrBulkDialog={qrBulkDialog}
                setQrBulkDialog={setQrBulkDialog}
                assetsSelected={selectedAssets}
                accessgroupIndexDb={accessgroupIndexDb}
              />
            )}
          </div>
          
        </div>
      </div>
    </div>
    <AssetOverviewTour hasAssets={assets.length > 0}>
    </AssetOverviewTour>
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
        "navigation",
        "settings",
        "ui-guide-custom-tooltip",
        "bulk-qr"
      ])),
    },
  };
}

export default AssetOverView;
