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
import axios from "axios";
import AssetSeriesTable from "@/components/assetOverview/asset-series-table";
import { Toast, ToastMessage } from "primereact/toast";
import { Asset } from "@/interfaces/assetTypes";
import Sidebar from "@/components/sidebar";
import Navbar from "@/components/navbar";
import "../../styles/asset-series-details.css";
import { fetchAssetsByProduct, getCompanyIfricId } from "@/utility/asset";
import { showToast } from "@/utility/toast";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import AssetSeriesTableHeader from "@/components/assetOverview/asset-series-table-header";
import QRCodeDialog from "@/components/qrcode-dialog";
import { generateQrCode } from "@/utility/form-util";
import { FiCopy, FiEdit3 } from "react-icons/fi";
import { RiDeleteBinLine } from "react-icons/ri";
import CloneDialog from "@/components/assetOverview/clone-dialog";
import DeleteDialog from "@/components/assetOverview/delete-dialog";
import { getAccessGroup } from "@/utility/indexed-db";
import { ContextMenu } from "primereact/contextmenu";
import { useDispatch, useSelector } from "react-redux";
import {setProductAssetName} from "@/redux/productAssets/productAssetsSlice"
import { AppDispatch, RootState } from "@/redux/store";
import { fetchQrCodeById } from "@/utility/asset";
import { deleteAsset, archiveAsset, certifyProductSpecificAssets, setAutoCertModel, unSetAutoCertModel } from "@/utility/asset-overview";
import { fetchModelObjects } from "@/redux/model-objects/modelObjectsSlice";
import { AssetSeriesDetailsNavigationTour } from "@/components/ui-navigation-guide/asset-series-by-productname-tour";
import { selectAssetSeries, updateAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
import { IoEyeOutline } from "react-icons/io5";
import moment from "moment";
import { updateAssetData } from "@/redux/asset/assetsSlice";
import PaginatorDropdown from "@/components/assetOverview/paginator-dropdown";
import { createRoot } from "react-dom/client";
import Image from "next/image";
import { fetchModelByProductName } from "@/utility/asset-series";
import QrBulkDialog from "@/components/assetOverview/qrBulk-dialog";
import { copyToClipboard, formatString } from "@/utility/products-table";
import { BiImage } from "react-icons/bi";
import { InputSwitch } from "primereact/inputswitch";
import InfoElement from "@/components/dashboard/info";
import EventTimeline from "@/components/model-details/event-timeline";
import QRCustomization from "@/components/model-details/qr-customization";
import Certification from "@/components/model-details/certification";
import { getCompanySubscriptionAndDppAccess } from "@/utility/auth";
import { Button } from "primereact/button";
import { createStyledQrCode, fetchGlobalQrCodeMetadata, fetchQrCodeImage, fetchQrCodeMetadata, generateStyledQrCodeBlob, getAssetQrUrl, getModelQrUrl } from "@/utility/qrCodes";
import { fetchCompanyBatchesByModel } from "@/utility/batch";
import { Batch } from "@/interfaces/batchesTypes";
import BatchesTable from "@/components/batches/batches-table";
import { customAccessTemplate } from "@/utility/restriction";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL;
const environment = process.env.NEXT_PUBLIC_ENVIRONMENT;
type ExpandValue = {
  [key: string]: boolean;
};
interface AssetSeriesType {
  product_name: string;
  product_image: string | null;
  asset_manufacturer_name?: string;
  total_assets: number;
  total_digital_twin: number;
}
const AssetSeries = () => {
  const seriesData = useSelector(selectAssetSeries);
  const assetData = useSelector((state: RootState) => state.assetsSlice.assets);
  const productAssets = useSelector((state: RootState) => state.productAssets.productAssets);
  const router = useRouter();
  const [productName, setProductName] = useState<string>("");
  const [modelAssets, setModelAssets] = useState<Asset[]>([]);
  const [companyTwinCount, setCompanyTwinCount] = useState<number>(0);
  const toast = useRef<Toast>(null);
  const [showExtraCard, setShowExtraCard] = useState<boolean>(false);
  const [productModelPagination, setProductModelPagination] = useState({
    currentPage: 0,
    selectedRowsPerPage: "10",
  });
  const [enableReordering, setEnableReordering] = useState(false);
  const dataTableCardWidth = showExtraCard ? "70%" : "100%";
  const [assetDataId, setAssetDataId] = useState("");
  const [originalQRCode, setOriginalQRCode] = useState<string | null>(null);
  const [isS3image, setS3Image] = useState(false);
  const [qrCodeLink, setQrCodeLink] = useState<string | null>(null);
  const [isDialogVisible, setIsDialogVisible] = useState<boolean>(false);
  const [selectedGroupOption, setSelectedGroupOption] = useState(null);
  const [isBlue, setIsBlue] = useState(false);
  const [expandValue, setExpandValue] = useState<ExpandValue>({});
  const cm = useRef(null);
  const headerMenu = useRef(null);
  const { t } = useTranslation(["overview", "placeholder","product-details", "navigation"]);
  const [globalFilterValue, setGlobalFilter] = useState<string>("");
  const [originalAssets, setOriginalAssets] = useState<Asset[]>([]);
  const qrCodeDialogRef = useRef<HTMLDivElement>(null);
  const [productType, setProductType] = useState<string>("");
  const [maximiseAsset, setMaximiseAsset] = useState<boolean>(true);
  const [maximiseResource, setMaximiseResource] = useState<boolean>(true);
  const [maximiseAssets, setMaximiseAssets] = useState<boolean>(true);
  const [selectedProduct, setSelectedProduct] = useState({});
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState("");
  const [selectedDeleteName, setSelectedDeleteName] = useState("");
  const [cloneDialog, setCloneDialog] = useState(false);
  const [selectedClone, setSelectedClone] = useState<Asset | null>(null);
  const [accessgroupIndexDb, setAccessgroupIndexedDb] = useState<any>(null);
  const [showContextMenu, setShowContextMenu] = useState(true);
  const [encodedProductName, setEncodedProductName] = useState("");
  const dispatch = useDispatch<AppDispatch>();
  const assetSeriesData = useSelector(selectAssetSeries);
  const modelObjectData = useSelector((state: RootState) => state.modelObjects.modelObjects );
  const [currentSeries, setCurrentSeries] = useState<AssetSeriesType | null>(null);
  const [tableLoading, setTableLoading] = useState(false);
  const [isQrLoading, setIsQrLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [qrDialogVisible, setQrDialogVisible] = useState(false);
  const [selectedModel, setSelectedModel] = useState("");
  const qrCodeStylingLibRef = useRef<any>(null);
  const dropdownOptions =[
    {label: "All Products", value: "All Products"},
    {label: "Unique Serial Number Products", value: "Batch with Serial Number"},
    {label: "Unique Batch Group Products", value: "Batch with Group"},
    {label: "Unique Batch number Products ", value: "Batch without Serial Number"}
  ]
  const [filterBatches, setFilterBatches] = useState(dropdownOptions[0].label);
  const dataTableStyle: CSSProperties = {
    flexGrow: 1,
    overflow: "auto",
  };
  const items = [
    {
      label: t("overview:menu_item_9"),
      icon: <Image src="/menu-model/product-icon.svg" width={18} height={18} alt="Create Product" />,
      command: () => { handleCreateAssetClick() },
      template: customAccessTemplate(t("overview:menu_item_9"),
      <Image src="/menu-model/product-icon.svg" width={18} height={18} alt="Create Product" />,
      accessgroupIndexDb?.access_group_DPP?.create
      ),
      disabled: !accessgroupIndexDb?.access_group_DPP?.create,
    },
    {
      label: t("overview:menu_item_10"),
      icon: <Image src="/menu-model/batch.svg" width={18} height={18} alt="Create Product" />,
      command: () => { handleCreateModelClick() },
      template: customAccessTemplate(t("overview:menu_item_10"),
      <Image src="/menu-model/batch.svg" width={18} height={18} alt="Create Product" />,
      accessgroupIndexDb?.access_group_DPP?.create
      ),
      disabled: !accessgroupIndexDb?.access_group_DPP?.create,
    },
    {
      label: t("overview:action_item_4"),
      icon: <img src="/menu-model/print-qr-icon.svg" alt="bulk-qr-image"/> ,
      command :() => setQrDialogVisible(true)
    },
    { 
      label: t("overview:menu_item_5"),
      icon: <IoEyeOutline />,
      command: () => {
        router.push({ pathname: "/asset-series/model-view", query: {value: encodedProductName, type: "model"} })
      },
      template: customAccessTemplate(t("overview:menu_item_5"),
      <IoEyeOutline />,
      accessgroupIndexDb?.access_group_DPP?.read
      ),
      disabled: !accessgroupIndexDb?.access_group_DPP?.read,
    },
    { 
      label: t("overview:menu_item_3"),
      icon: <FiEdit3 />,
      command :() => { router.push(`/model-object/edit/${encodedProductName}`) },
      template: customAccessTemplate(t("overview:menu_item_3"),
      <FiEdit3 />,
      accessgroupIndexDb?.access_group_DPP?.update
      ),
      disabled: !accessgroupIndexDb?.access_group_DPP?.update,
    }
    ];
    const [currentTab, setCurrentTab] = useState("products");
    const [subscriptionDppAccess, setSubscriptionDppAccess] = useState(null);
    const [batchData, setBatchData] = useState<Batch[]>([]);
    const [batchesPagination, setBatchesPagination] = useState({
      currentPage: 0,
      selectedRowsPerPage: "10",
    });

    useEffect(() => {
      const fromValue = localStorage.getItem("from");
      if (fromValue === "create-batch-assets") {
        setCurrentTab("batches");
        localStorage.removeItem("from");
      }  
    }, []);

  useEffect(() => {
    const storedAssetPaginatorValue = localStorage.getItem("modelDetailspaginatorValue");
    if (storedAssetPaginatorValue) {
      setProductModelPagination((prev) => ({
        ...prev,
        selectedRowsPerPage: storedAssetPaginatorValue
      }));
    }

    const sortedAsset = [...productAssets.modelAsset].sort((a, b) => {
      // Convert expiry_on to Date objects
      const aDate = moment(a.creation_date, "DD.MM.YYYY HH:mm:ss");
      const bDate = moment(b.creation_date, "DD.MM.YYYY HH:mm:ss");
      return bDate - aDate;
    });
    setModelAssets(sortedAsset);
    setOriginalAssets(sortedAsset);
    setCompanyTwinCount(productAssets.companyTwinCount);
    setProductType(productAssets.modelAsset[0]?.asset_category);
  }, [productAssets]);

  useEffect(()=>{
    // if(modelAssets.length > 0) {
    //   resetTable()
    // }
    if (!modelAssets.length) {
    dispatch(fetchModelObjects());
    loadQRCodeStyling();
  }
  },[])
  useEffect(() => {
    if (!productName || !accessgroupIndexDb){
      return
    }
      fetchBatchData();
  }, [currentSeries, accessgroupIndexDb])

  const fetchBatchData = async () => {
    const company_ifric_id = accessgroupIndexDb.company_ifric_id
    const product_model = productName;
    try {
      const response = await fetchCompanyBatchesByModel(company_ifric_id, product_model);
      if (response) {
        setBatchData(response);
      }
    } catch (error: any) {
      showToast(toast, "error", "Error", error.response?.data.message);
    }
  }


  const handleFocusChange = async (e:{value:boolean}) => { 
    setIsFocused(e.value);
    if(e.value === true) {
      await setAutoCertModel(productName);
    } else {
      await unSetAutoCertModel(productName);
    }
  };
  const loadQRCodeStyling = async () => {
    try {
      const QRCodeStylingLib = await import("qr-code-styling");
      qrCodeStylingLibRef.current = QRCodeStylingLib.default;
    } catch (error) {
      console.error("Failed to load QR code styling library:", error);
    }
  };
  const fetchAsset = async () => {
    setTableLoading(true);
    try {
      const response = await fetchAssetsByProduct(productName);
      if (response && response.modelAsset.length) {
        const sortedAsset = [...response.modelAsset].sort((a, b) => {
          // Convert expiry_on to Date objects
          const aDate = moment(a.creation_date, "DD.MM.YYYY HH:mm:ss");
          const bDate = moment(b.creation_date, "DD.MM.YYYY HH:mm:ss");
          return bDate - aDate;
        });

        setModelAssets(sortedAsset);
        setOriginalAssets(sortedAsset);
        // setCompanyTwinCount(response.companyTwinCount);
        // setProductType(response.modelAsset.length > 0 ? response.modelAsset[0]?.asset_category || "" : "");
      }
      setTableLoading(false);
    } catch (error) {
      setTableLoading(false);
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Error fetching assets");
      }
    }
  };

  const fetchModelData = async () => {
    try {
      const response = await fetchModelByProductName(productName);
      if(response){
        setIsFocused(response.auto_cert);
        setCurrentSeries(response.properties);
          setCompanyTwinCount(response.total_digital_twin ?? 0);
          setProductType(response.properties?.asset_category || '');
          // setModelAssets([]);
          // setOriginalAssets([]);
      }
    } catch(error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Error fetching assets");
      }
    }
  }

  useEffect(() => {
    if (router.isReady && assetSeriesData) {
      const { product } = router.query;
      if (product && typeof product === "string") {
        setEncodedProductName(product)
        const decodedProductName = decodeURIComponent(product);
        setProductName(decodedProductName)
        
        // const found = assetSeriesData.find(series => series.product_name === decodedProductName);
        // if (found) {
        //   setIsFocused(found.modelObject.auto_cert)
        //   setCurrentSeries(found);
        //   setProductName(found.product_name);
        //   setCompanyTwinCount(found.total_digital_twin);
        //   setProductType(found.asset_manufacturer_name || '');
        //   setModelAssets([]);
        //   setOriginalAssets([]);
        // }
        // else{
        //   setProductName(decodedProductName)
        // }
        setSelectedModel(decodedProductName);
        dispatch(setProductAssetName(decodedProductName));
      }
    }
  }, [router.isReady, assetSeriesData, router.query]);

  useEffect(() => {
    if (productName && (!modelAssets.length)) {
      fetchModelData();
      fetchAsset();
    }
  }, [productName]);


  useEffect(() => {
    const fetchAccessGroup = async () => {
      try {
        const data = await getAccessGroup();
        setAccessgroupIndexedDb(data);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response) {
          showToast(toast, "error", "Error", error.response?.data.message);
        } else {
          showToast(toast, "error", "Error", "Failed to fetch access group data");
        }
      }
    };

    fetchAccessGroup();
  }, []);

  const fetchPlanData = async () => {
    if(accessgroupIndexDb?.company_ifric_id){
      try {
        const response = await getCompanySubscriptionAndDppAccess(accessgroupIndexDb.company_ifric_id);
  
        if (response && response.status === 200) {
          const { company_subscription, subscription_dpp_access } = response.data;
          setSubscriptionDppAccess(subscription_dpp_access);
        } else {
  
          showToast(toast, "error", "Error", "Error fetching plan details.");
        }
      } catch (error: any) {
        showToast(toast, "error", "Error fetching plan status:", error.message);
      }
    }
  };
  useEffect(() => {
    fetchPlanData();
  }, [accessgroupIndexDb]);

  const onPage = (event) => {
    setProductModelPagination((prev) => ({
      ...prev,
      currentPage: event.first / event.rows
    }));
  }

  const getTypeByProductName = (modelObjects: any[], productName: string): string => {
    const matchedObject = modelObjects.find(
      (modelObject) => modelObject.product_name === productName
    );
    return matchedObject?.type || "";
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
          showToast(toast, "error", "Error", "Failed to fetch QR code");
        } else {
          showToast(toast, "error", "Error", "Failed to fetch QR code");
        }
      }
  };

  const qrCodeTemplate = (rowData: Asset) => {
    const handleQrCodeClick = () => {
      setAssetDataId(rowData?.id);
      fetchQRCode(rowData?.id, rowData?.product_name,accessgroupIndexDb); 
      setIsDialogVisible(true);
    };

    return (
      <button onClick={handleQrCodeClick} className="transparent-btn">
        <img src="/qr-code-2.svg" alt="qr-icon" style={{ cursor: "pointer" }} />
      </button>
    );
  };

  const toggleColor = () => {
    setIsBlue(!isBlue);
  };

  const toggleExpansion = (key: string) => {
    setExpandValue((prevState) => ({
      ...prevState,
      [key]: !prevState[key],
    }));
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

  const assetStatusBodyTemplate = (rowData: any) => {
    return (
      <div>
        {rowData?.asset_status === "complete" ? (
          <div
            className="flex gap-2 justify-content-start align-items-center tr-text"
            style={{ width: "271px" }}
          >
            <img
              className="asset_status"
              src="/complete-asset-icon.svg"
              alt="complete-icon"
            />
            <p>Complete</p>
          </div>
        ) : (
          <div
            className="flex gap-2 justify-content-start align-items-center tr-text"
            style={{ width: "271px" }}
          >
            <img
              className="asset_status"
              src="/incomplete-asset-icon.svg"
              alt="incomplete-icon"
            />
            <p>InComplete</p>
          </div>
        )}
      </div>
    );
  };

  const handleCommonSearch = (value: string) => {
    setGlobalFilter(value);

    if (value.length === 0) {
      setModelAssets(originalAssets);
    } else {
      const filteredAssets = originalAssets.filter(
        (asset) =>
          asset?.product_name?.toLowerCase().includes(value.toLowerCase()) ||
          asset?.asset_category?.toLowerCase().includes(value.toLowerCase()) ||
          asset?.asset_serial_number
            ?.toLowerCase()
            .includes(value.toLowerCase()) ||
          asset?.id?.toLowerCase().includes(value.toLowerCase()) ||
          asset?.asset_manufacturer_name
            ?.toLowerCase()
            .includes(value.toLowerCase())
      );
      setModelAssets(filteredAssets);
    }
  };

  

 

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
          toast,
          "success",
          "success",
          "QR code generated and uploaded successfully"
        );
      } else {
        // Handle cases where qrCodeResult is null or doesn't have a url
        showToast(
          toast,
          "error",
          "Error",
          "Failed to generate or upload QR code"
        );
      }
    }
  };

  const handleCreateAssetClick = () => {
    const type = getTypeByProductName(modelObjectData, productName);
    if (type) {
      router.push({  pathname: "/asset/create/create-asset",query: { type, product_name: productName }, });
    }
  };

  const handleCreateModelClick = () => {
    const type = getTypeByProductName(modelObjectData, productName);
    if (type) {
      router.push({pathname:"/asset/create/create-batch-assets", query: { type, product_name: productName }});
    }
  };

  const handleMaximiseCreateAsset = () => {
    if (maximiseAsset) {
      setMaximiseAsset(false);
    } else {
      setMaximiseAsset(true);
    }
  };

  const handleMaximiseCreateResource = () => {
    if (maximiseResource) {
      setMaximiseResource(false);
    } else {
      setMaximiseResource(true);
    }
  };

  const handleMaximiseAssets = () => {
    if (maximiseAssets) {
      setMaximiseAssets(false);
    } else {
      setMaximiseAssets(true);
    }
  };


  useEffect(() => {
    localStorage.setItem("modelDetailspaginatorValue", String(productModelPagination.selectedRowsPerPage));
  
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

        root.render(
          <PaginatorDropdown
            selectedRowsPerPage={ productModelPagination.selectedRowsPerPage}
            onRowsPerPageChange={(value) => {
                setProductModelPagination({ currentPage: 0, selectedRowsPerPage: value }); 
            }}
          />
        );
    }
  }, [
    productModelPagination.selectedRowsPerPage,
  ]);

  const handleClick = (event: React.MouseEvent, rowData: Asset) => {
    event.preventDefault();
    setSelectedProduct(rowData);
    cm.current.show(event);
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
  }

  const menuModel = [
    {
      label: "Edit",
      icon: <FiEdit3 />,
      command: () => {
    
          if (accessgroupIndexDb?.access_group_DPP?.update) {
            if (selectedProduct && selectedProduct?.id) {
              router.push(`/asset/edit/${selectedProduct?.id}`);
            } else {
              showToast(toast, "error", "Error", "No product selected for editing");
            }
          } else {
            showToast(
              toast,
              "error",
              "Access Denied",
              "You don't have permission to edit"
            );
          }
      },
      disabled: !accessgroupIndexDb?.access_group_DPP?.update,
    },
    {
      label: "Clone",
      icon: <FiCopy />,
      command: () => {
        if (selectedProduct && accessgroupIndexDb?.access_group_DPP?.create) {
          setSelectedClone(selectedProduct);
          setCloneDialog(true);
        } else {
          showToast(
            toast,
            "error",
            "Access Denied",
            "You don't have permission to clone"
          );
        }
      },
      disabled: !accessgroupIndexDb?.access_group_DPP?.create,
    },
    {
      label: "View",
      icon: <i className="pi pi-eye" />,
      command: () => {
        const assetId = selectedProduct?.id;
        router.push({ pathname: "/asset-view", query: { value: assetId, type: "model" } })
      },
    },
    {
      label: "Certificates",
      icon: <i className="pi pi-verified" />,
      command: () => {
        if (selectedProduct?.id) {
          router.push({
            pathname: "/certificates",
            query: { asset_ifric_id: selectedProduct.id },
          });
        } else {
          showToast(
            toast,
            "error",
            "No Asset Selected",
            "Please select an asset first"
          );
        }
      }
    },
      {
        label: "Delete",
        icon: <RiDeleteBinLine />,
        command: () => {
          if (accessgroupIndexDb?.access_group_DPP?.delete) {
            if (selectedProduct) {
                setDeleteDialog(true);
                setSelectedDeleteName(selectedProduct.product_name);
                setSelectedDeleteId(selectedProduct.id); 
            }
          }
        else {
          showToast(
            toast,
            "error",
            "Access Denied",
            "You don't have permission to delete"
          );
        }
      },
      disabled: !accessgroupIndexDb?.access_group_DPP?.delete,
    },
  ];

  const handleDeleteAsset = async (assetId: string) => {
    try {
      const companyIfricId = await getCompanyIfricId();  
        if (companyIfricId) {
          const response = await archiveAsset(assetId);
          if (response?.data) {
            // update redux data after deletion
            const updatedData = assetData.filter((value) => value.id !== assetId);
            dispatch(updateAssetData(updatedData));

            // update model product count in asset series redux after successfull deletion
            if (seriesData.length) {
              const updatedSeriesData = seriesData.map((value) => {
                if (value.product_name === selectedDeleteName) {
                  return {
                    ...value,
                    total_assets: Number(value.total_assets) - 1
                  };
                }
                return value;
              });
              dispatch(updateAssetSeries(updatedSeriesData));
            }
            
            showToast(
              toast,
              "success",
              "Deleted success",
              "Asset deleted successfully"
            );
          } else {
            showToast(toast, "error", "Error", "Failed to delete asset");
          }
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to delete asset");
      }
    }
  };
  
  const handleCertifyAll = async () => {
    try {
      const response = await certifyProductSpecificAssets(productName);
      if(response?.data) {
        showToast(
          toast,
          "success",
          "Certified success",
          "Assets Certified successfully"
        );
      }
    } catch (error: any) {
      if (axios.isAxiosError(error)) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to certify all asset");
      }
    } finally {
      // after certify all assets reload the asset cache
      dispatch(updateAssetData([]));
      await fetchAsset();
    }
  }

const handleTabChange = (tab: string)=>{
  setCurrentTab(tab);
}

  return (
    <div className="container">
      <Toast ref={toast} />
    
      <div className="flex">
        <Sidebar />
        {showContextMenu && (
                <ContextMenu
                  model={menuModel}
                  ref={cm}
                  onHide={() => setSelectedProduct(null)}
                />
              )}
        <div className="main_content_wrapper">
          <div className="navbar_wrapper">
            <Navbar navHeader={t("overview:top_header_text_model")} />
          </div>
          <div className="create_asset_content_wrapper">
            {/* header */}
            <div className="model_details_header_rows">
            <div className="second_header">
              <div className="product_details">
                <div className="product_details_image_wrapper">
                  {currentSeries && currentSeries.product_image ? (
                    <img src={currentSeries.product_image} width={80} height={80} alt={productName} className="product_details_image" />
                  ) : (
                    <div className="product-no-img"><BiImage /></div>
                  )}
                </div>
                <div className="heading_div">
                  <h1 className="product_heading">{productName}</h1>
                  <p className="product_location">{productType || ""}
                  </p>
                </div>
              </div>
              <div className="product_creation_details">
                {/* <FocusToggle 
                  checked={isFocused} 
                  onChange={handleFocusChange} 
                  label={t("overview:auto_certification")}
                /> */}
                {/* <button className="global-button is-grey">
                  <Image src="/sidebar/certificate_icon.svg" width={16} height={16} alt="Certify all" />
                  {t("overview:certify_all")}
                  </button> */}
                <div className="status_details">
                  <div className="model_last_updated_wrapper">
                    <Image src="/model-details/model_details_calendar.svg" width={16} height={16} alt="calendar icon" />
                    <div>
                      <div className="model_update_label">Last updated</div>
                      <div className="model_update_date"><span>22.12.2023</span>{" "}(11:28:02)</div>
                    </div>
                  </div>
                  <div className="active_status">
                  <div className="model_status_dot"></div>
                  <p className="model_status_text">{t("overview:active")}</p>
                    {/* <p>{modelAssets.length} {t("overview:second_header_text")}</p> */}
                  </div>
                  <div>
                  <ContextMenu model={items} ref={headerMenu}/>
                  <img src="/menu.svg" alt="menu-icon" 
                  style={{ cursor: 'pointer' }}
                   onClick={(e) => headerMenu.current.show(e)} 
                  />
                  </div> 
                </div>
              </div>
            </div>
              <div className="model_details_analytics_row">
                <div className="model_details_analytics_card">
                  <Image src="/model-details/product_icon.svg" width={24} height={24} alt="calendar icon" />
                  <div>
                    <div className="model_details_analytics_card_value">{String(currentSeries?.total_assets || modelAssets.length)}</div>
                    <div className="model_details_analytics_card_label">Products</div>
                  </div>
                </div>
                <div className="model_details_analytics_card">
                  <Image src="/model-details/batches_icon.svg" width={24} height={24} alt="calendar icon" />
                  <div>
                    <div className="model_details_analytics_card_value">{batchData ? batchData?.length : 0}</div>
                    <div className="model_details_analytics_card_label">Batches</div>
                  </div>
                </div>
                <div className="model_details_analytics_card">
                  <Image src="/model-details/certificates_icon.svg" width={24} height={24} alt="calendar icon" />
                  <div>
                    <div className="model_details_analytics_card_value">{modelAssets.flat().filter(asset => asset.asset_cert_valid === true).length}</div>
                    <div className="model_details_analytics_card_label">Product Certificates</div>
                  </div>
                </div>
                <div className="model_details_analytics_card">
                  <Image src="/model-details/pdt_icon.svg" width={24} height={24} alt="calendar icon" />
                  <div>
                    <div className="model_details_analytics_card_value">{String(currentSeries?.total_digital_twin || companyTwinCount)}</div>
                    <div className="model_details_analytics_card_label">Process Data Twins</div>
                  </div>
                </div>
              </div>
            </div>
            {/* tab panel */}
            <div className="model_details_tab">
              <div className="model_details_tab_header">
                <button className={`global-button is-link model_details_tab_trigger ${currentTab === "products" ? "active" : ""}`} onClick={() => { handleTabChange("products") }}>Products</button>
                <Button className={`global-button is-link model_details_tab_trigger ${currentTab === "batches" ? "active" : ""}`} onClick={() => { handleTabChange("batches") }} 
                  tooltip={t("navigation:sidebar.comingSoon")} 
                  tooltipOptions={{ position: "bottom", event: "both", showOnDisabled: true, disabled: environment !== "production" }} 
                  disabled={environment === "production" ? true : false}
                >Batches</Button>
                <button className={`global-button is-link model_details_tab_trigger ${currentTab === "certification" ? "active" : ""}`} onClick={() => { handleTabChange("certification") }}>Certification</button>
                <Button className={`global-button is-link model_details_tab_trigger ${currentTab === "events" ? "active" : ""}`} onClick={() => { handleTabChange("events") }} 
                  tooltip={t("navigation:sidebar.comingSoon")} 
                  tooltipOptions={{ position: "bottom", event: "both", showOnDisabled: true, disabled: environment !== "production" }} 
                  disabled={environment === "production" ? true : false}
                >Events</Button>
                <Button className={`global-button is-link model_details_tab_trigger ${currentTab === "customization" ? "active" : ""}`} onClick={() => { handleTabChange("customization") }} 
                  tooltip={t("navigation:sidebar.comingSoon")} 
                  tooltipOptions={{ position: "bottom", event: "both", showOnDisabled: true, disabled: environment !== "production"}} 
                  disabled={environment === "production" ? true : false}
                >Customization</Button>
              </div>
              <div className="model_details_tab_content">
                {currentTab === "products" && (
                  <div className="model_details_tab_panel">
                    <div className="create_asset_div">
                      <div className="asset_table_div">
                        <p className="asset_table_count">{modelAssets.length}</p>
                        <h1 className="asset_heading">{t("overview:second_header_text")}</h1>
                      </div>
                      <div className="asset_table">
                        <AssetSeriesTableHeader
                          enableReordering={enableReordering}
                          setEnableReordering={setEnableReordering}
                          globalFilterValue={globalFilterValue}
                          onFilter={(e: React.ChangeEvent<HTMLInputElement>) =>
                            handleCommonSearch(e.target.value)
                          }
                          selectedProduct={selectedProduct}
                          filterBatches={filterBatches}
                          setFilterBatches={setFilterBatches}
                          dropdownOptions={dropdownOptions}
                        />
                        <div
                          style={{
                            position: "relative",
                            display: "flex",
                            height: "calc(100svh - 247px)",
                            marginRight: "-24px"
                          }}
                          className="details_page_table_wrapper"
                        >
                          <div
                            className="mt-4"
                            style={{ ...dataTableStyle, width: dataTableCardWidth }}
                          >
                            <AssetSeriesTable
                              currentPage={productModelPagination.currentPage}
                              selectedRowsPerPage={productModelPagination.selectedRowsPerPage}
                              enableReordering={enableReordering}
                              cm={cm}
                              selectedGroupOption={selectedGroupOption}
                              t={t}
                              qrCodeTemplate={qrCodeTemplate}
                              toggleColor={toggleColor}
                              isBlue={isBlue}
                              assetIdBodyTemplate={assetIdBodyTemplate}
                              assetsData={modelAssets}
                              assetStatusBodyTemplate={assetStatusBodyTemplate}
                              actionItemsTemplate={actionItemsTemplate}
                              setSelectedProduct={setSelectedProduct}
                              loading={tableLoading}
                              onPage={onPage}
                              paginatorDropdown={
                                <PaginatorDropdown
                                  selectedRowsPerPage={productModelPagination.selectedRowsPerPage}
                                  onRowsPerPageChange={(value) => {
                                    setProductModelPagination((prev) => ({ ...prev, selectedRowsPerPage: value }));
                                  }}
                                />
                              }
                              filterBatches={filterBatches}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                {currentTab === "batches" && (
                  <div className="model_details_tab_panel">
                    <div className="create_asset_div">
                      <div className="asset_table_div">
                        <p className="asset_table_count">{batchData ? batchData.length : 0}</p>
                        <h1 className="asset_heading">{t("overview:multiple_batches")}</h1>
                      </div>
                      <div className="asset_table">
                      <div
                          style={{
                            position: "relative",
                            height: "calc(100svh - 247px)",
                            marginRight: "-24px"
                          }}
                          className="details_page_table_wrapper"
                        >
                      <BatchesTable
                        batchesData={batchData}
                        activeTab={"Active"}
                        currentPage={batchesPagination.currentPage}
                        selectedRowsPerPage={Number(batchesPagination.selectedRowsPerPage)}
                        accessgroupIndexDb={accessgroupIndexDb?.access_group_DPP}
                        fetchBatchData={fetchBatchData}
                        paginatorDropdown={
                          <PaginatorDropdown
                            selectedRowsPerPage={batchesPagination.selectedRowsPerPage}
                            onRowsPerPageChange={(value) => {
                              console.log("value", value);
                              setBatchesPagination((prev) => ({ ...prev, selectedRowsPerPage: value }));
                            }}
                          />
                        }
                        onPage={onPage}
                        loading={tableLoading}
                        batchDataLength={batchData.length ?? 0}
                      />
                      </div>
                    </div>
                    </div>
                  </div>
                )}
                {currentTab === "certification" && (
                  <div className="model_details_tab_panel">
                    <Certification handleCertifyAll={handleCertifyAll} modelAssets={modelAssets} isFocused={isFocused} handleFocusChange={handleFocusChange} subscriptionDppAccess={subscriptionDppAccess}/>
                  </div>
                )}
                {currentTab === "events" && (
                  <div className="model_details_tab_panel">
                    <EventTimeline productName={productName}/>
                  </div>
                )}
                {currentTab === "customization" && (
                  <div className="model_details_tab_panel">
                    <QRCustomization accessgroupIndexDb={accessgroupIndexDb} modelData={encodedProductName}/>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {(cloneDialog && selectedClone) &&
          <CloneDialog
          cloneDialog={cloneDialog}
          setCloneDialog={setCloneDialog}
          selectedProduct={{...selectedClone}}
          cloneSeries="Asset Series"
          setTableLoading={setTableLoading}
          isAssetClone={true}
          />
          }
         {deleteDialog &&
          <DeleteDialog
          deleteDialog={deleteDialog}
          setDeleteDialog={setDeleteDialog}
          selectedValue={selectedDeleteId}
          handleDelete={handleDeleteAsset}
          deleteItemName={selectedDeleteName}
          />
          }
      <QRCodeDialog
        qrCodeLink={qrCodeLink}
        dialogProp={isDialogVisible}
        setDialogProp={setIsDialogVisible}
        qrCodeDialogRef={qrCodeDialogRef}
        isS3image={isS3image}
        originalQRCode={originalQRCode}
        saveToS3={saveToS3}
        isQrLoading={isQrLoading} 
        assetDataId={assetDataId}
      />
      {qrDialogVisible && (
        <QrBulkDialog
        qrBulkDialog={qrDialogVisible}
        setQrBulkDialog={setQrDialogVisible}
        modelAsset={selectedModel}
      />
      )}
       <AssetSeriesDetailsNavigationTour> </AssetSeriesDetailsNavigationTour>
    </div>
  );
};

export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        "header",
        "overview",
        "placeholder",
        "navigation",
        "settings",
        "product-details"
      ])),
    },
  };
}

export default AssetSeries;
