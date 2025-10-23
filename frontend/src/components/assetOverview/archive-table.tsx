import { FilterMatchMode } from 'primereact/api';
import React, { useEffect, useRef, useState } from 'react'
import ProductArchiveHeader from '../tableHeaders/product-archive-header';
import axios from 'axios';
import { Asset } from '@/interfaces/assetTypes';
import moment from 'moment';
import {
  assetTypeBodyTemplate,
  ifricIdHeader,
  productNameBodyTemplate,
  productNameHeader,
  productTypeHeader,
  batchNumberBodyTemplate,
  batchNumberHeader,
  createdAtBodyTemplate,
  createdHeader,
  brandHeader,
  brandBodyTemplate,
  certificateHeader,
  certificateBodyTemplate,
  filterAssets,
  checkboxContainer,
  typeHeader,
  typeBodyTemplate
} from "@/utility/products-table";
import { getCompanyIfricId, deleteSelectedAsset } from '@/utility/asset';
import { useTranslation } from 'react-i18next';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { ContextMenu } from 'primereact/contextmenu';
import { IoEyeOutline } from 'react-icons/io5';
import { useRouter } from 'next/router';
import { createRoot } from 'react-dom/client';
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import UnArchiveDialog from "./unarchive-dialog";
import { updateAssetData } from "@/redux/asset/assetsSlice";
import { updateAssetSeries, selectAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { unArchiveAsset, unarchiveSelectedAssets } from '@/utility/asset-overview';
import Image from 'next/image';
import DeleteDialog from "@/components/assetOverview/delete-dialog";
import { deleteAsset } from "@/utility/asset-overview";
import { customAccessTemplate } from "@/utility/restriction";
import { PdtHeader, skuBodyTemplate1, skuHeader } from '@/utility/model-table';
import { Skeleton } from 'primereact/skeleton';

const ArchiveTable:React.FC<any> = ({archiveData,activeTab, assetIdBodyTemplate, selectedRowsPerPage,
   currentPage, paginatorDropdown, onPage, accessgroupIndexDb, fetchArchivedData, archiveDataLength, loading, expandedKeysByTab, setExpandedKeysByTab
  }) => {
  const [enableReordering, setEnableReordering] = useState(false);
  const [selectedGroupOption, setSelectedGroupOption] = useState(null);
  const [selectedFilters, setSelectedFilters] = useState({});
  const [globalFilterData, setGlobalFilterData] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Asset | null>(null);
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
  const groupOptions =[
    { label: "Product Type", value: "type" },
    { label: "Brand", value: "brand" },
    { label: "Archived Date", value: "meta_data.archived_at" }
  ];
  const [isBlue, setIsBlue] = useState(false);
  const cm = useRef<any>(null);
  const { t } = useTranslation(["overview", "placeholder"]);
  const [rangeDisplay, setRangeDisplay] = useState('');
  const [showContextMenu, setShowContextMenu] = useState(true);
  const router = useRouter();
  const toast = useRef<Toast>(null);
  const dispatch = useDispatch<AppDispatch>();
  const [unarchiveDialogVisible, setUnArchiveDialogVisible] = useState<boolean>(false);
  const [unarchiveAllDialogVisible, setUnArchiveAllDialogVisible] = useState<boolean>(false);
  const [selectedArchiveId, setSelectedArchiveId] = useState<string>("");
  const seriesData = useSelector(selectAssetSeries);
  const assetData = useSelector((state: RootState) => state.assetsSlice.assets);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteAllDialog, setDeleteAllDialog] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState("");
  const [selectedDeleteName, setSelectedDeleteName] = useState("");
  const [assetserialnumber, setAssetSerialNumber] = useState("");
  const [selectedArchiveAssets, setSelectedArchiveAssets] = useState([]);
  const [showSelectedArchive, setShowSelectedArchive]= useState(false);

  const toggleColor = () => {
    setIsBlue(!isBlue);
  };

  const onGlobalFilterChange = (e) => {
    const value = e.target.value;
    let _filters = { ...filters };

    _filters['global'].value = value;

    setFilters(_filters);
    setGlobalFilterData(value);
};

const handleClick = (event: React.MouseEvent, rowData: Asset) => {
  event.preventDefault();
  setSelectedProduct(rowData);
  if (cm.current) {
    cm.current.show(event);
  }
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

const menuModel = [
  {
    label: t("overview:menu_item_6"),
    icon: <img src="/menu-model/delete-icon.svg" alt="Copy" width={16} height={16} />,
    command: () => {
      const selectedCount = selectedArchiveAssets.length;
      if (selectedProduct) {
        if (selectedCount > 1) {
          setDeleteAllDialog(true);
        } else {
          setDeleteDialog(true);
          setSelectedDeleteId(selectedProduct.id);
          setAssetSerialNumber(selectedProduct.asset_serial_number);
        }
      }
    },
    template: customAccessTemplate(t("overview:menu_item_6"),
    <img src="/menu-model/delete-icon.svg" alt="Copy" width={16} height={16} />,
    accessgroupIndexDb?.access_group?.delete
    ),
    disabled: !accessgroupIndexDb?.access_group?.delete || !selectedProduct?.isPDT
  },
  {
    label: t("overview:menu_item_5"),
    icon: <IoEyeOutline />,
    command: () => {
      const assetId = selectedProduct?.id;
      router.push({ pathname: "/asset-view", query: { value: assetId, type: "archive" } })
    },
    template: customAccessTemplate(t("overview:menu_item_5"),
    <IoEyeOutline />,
    accessgroupIndexDb?.access_group?.read
    ),
    disabled: !accessgroupIndexDb?.access_group?.read
  },
  {
    label: t("overview:menu_item_8"),
    icon: <img src="/menu-model/unarchive-icon.svg" alt="unarchive" width={16} height={16} />,
    command: () => {
      const selectedCount = selectedArchiveAssets.length;
      if (selectedProduct) {
        if (selectedCount > 1) {
          setUnArchiveAllDialogVisible(true);
          return;
        } 
        setUnArchiveDialogVisible(true);
        setSelectedArchiveId(selectedProduct.id);
        setAssetSerialNumber(selectedProduct.asset_serial_number);
      }
    },
    template: customAccessTemplate(t("overview:menu_item_8"),
    <img src="/menu-model/unarchive-icon.svg" alt="unarchive" width={16} height={16} />,
    accessgroupIndexDb?.access_group?.delete
    ),
    disabled: !accessgroupIndexDb?.access_group?.delete || !selectedProduct?.isPDT
  },
];

const rowSkeleton = (width: string = "100%") => (
        <Skeleton width={width} height="1rem" borderRadius="10px" />
      );
  
const archiveColumnConfig = [
  {
    selectionMode: "multiple" as "multiple",
    headerStyle: { width: "3rem" },
    columnKey: "assetSelectCheckBox",
    body: loading ? rowSkeleton() : undefined
  },
  {
    columnKey: "productName",
    field: `product_name`,
    header: productNameHeader(t, toggleColor, isBlue),
    body: loading ? rowSkeleton() : productNameBodyTemplate,
    sortable: true,
  },
  {
    columnKey: "type",
    field: "type",
    header: productTypeHeader(t),
    body: loading ? rowSkeleton() : assetTypeBodyTemplate,
    sortable: true,
  },
  {
    columnKey: "isPDT",
    field: "isPDT",
    header: typeHeader,
    body: loading ? rowSkeleton() : typeBodyTemplate,
    sortable: true,
  },
  {
    columnKey: "brand",
    field: `brand`,
    header: brandHeader(t, toggleColor, isBlue),
   body: loading ? rowSkeleton() : brandBodyTemplate,
    sortable: true,
    sortFunction: (e) => {
      e.data.sort((a, b) => {
        const aData = a["brand"] || null;
        const bData = b["brand"] || null;
       
        if (aData === null && bData === null) return 0; 
        if (aData === null) return e.order === 1 ? 1 : -1; 
        if (bData === null) return e.order === 1 ? -1 : 1; 

        return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
      });
      return e.data;
    }
  },
  {
    columnKey: "sku",
    field: "sku",
    header: skuHeader(),
    body: loading ? rowSkeleton() : skuBodyTemplate1,
    headerStyle: { width: "8rem" }, 
  },
  // {
  //   field: "id",
  //   header: ifricIdHeader(t),
  //   body: assetIdBodyTemplate,
  //   columnKey: "ifricId",
  //   sortable: true,
  // },
  // {
  //   columnKey: "batchNumber",
  //   field: `batch_number`,
  //   header: batchNumberHeader(t),
  //   body: batchNumberBodyTemplate,
  //   sortable: true,
  // },
  // {
  //   columnKey: "pdtFlag",
  //   field: "isPDT",
  //   header: PdtHeader(t),
  //   //body: pdtFlagBodyTemplate,
  //   sortable: true
  // },
  {
    columnKey: "created",
    field: `created`,
    header:  t("overview:created"),
    body: loading ? rowSkeleton() : createdAtBodyTemplate,
    sortable: true,
    sortFunction: (e) => {
      const sortedData = [...e.data].sort((a, b) => {
        const aDate = moment(a.creation_date, "DD.MM.YYYY HH:mm:ss");
        const bDate = moment(b.creation_date, "DD.MM.YYYY HH:mm:ss");
  
        if (!aDate.isValid() || !bDate.isValid()) {
          return 0; 
        }

        if (e.order === 1) {
          return aDate - bDate; 
        } else {
          return bDate - aDate; 
        }
      });
      return sortedData;
    }
  },
  // {
  //   columnKey: "Certificate",
  //   field: `certificate`,
  //   header: certificateHeader(t),
  //   body: certificateBodyTemplate,
  //   sortable: true,
  //   sortFunction: (e) => {
  //     e.data.sort((a, b) => {
  //       const aValid = a.asset_cert_valid; 
  //       const bValid = b.asset_cert_valid;
  
  //       if (e.order === 1) { 
  //         return aValid === bValid ? 0 : aValid ? 1 : -1;
  //       } else { 
  //         return aValid === bValid ? 0 : aValid ? -1 : 1;
  //       }
  //     });
  //     return e.data;
  //   }
  // },
  {
    columnKey: "actions",
    body: loading ? rowSkeleton() : actionItemsTemplate,
  },
];

  const filterArchiveData: Asset[] = filterAssets(archiveData, selectedFilters, activeTab);

  const handleUnArchiveAsset = async (assetId: string) => {
    try {
      const response = await unArchiveAsset(assetId);
      if (response?.data) {
        setSelectedArchiveAssets([])
        // update redux data after unarchive
        if(selectedProduct) {
          const updatedData = [ ...assetData, selectedProduct];
          dispatch(updateAssetData(updatedData));
        } else if(selectedArchiveAssets.length) {
          const updatedData = [ ...assetData, selectedArchiveAssets[0]];
          dispatch(updateAssetData(updatedData));
        }
        
        // update model product count in asset series redux after successfull deletion
        if (seriesData.length) {
          const updatedSeriesData = seriesData.map((value: Record<string, string>) => {
            if (selectedProduct && value.product_name === selectedProduct?.product_name) {
              return {
                ...value,
                total_assets: Number(value.total_assets) + 1
              };
            } else if(selectedArchiveAssets.length && value.product_name === selectedArchiveAssets[0].product_name) {
              return {
                ...value,
                total_assets: Number(value.total_assets) + 1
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
          "Asset UnArchived successfully"
        );
      } else {
        showToast(toast, "error", "Error", "Failed to unArchive asset");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to unArchive asset");
      }
    } finally {
      await fetchArchivedData();
    }
  };

  const handleUnArchiveAllAsset = async () => {
    try {
      const assetIds = selectedArchiveAssets.map((asset: {id: string}) => asset.id);
      const response = await unarchiveSelectedAssets(assetIds);

      if (response && response.data) {
        const unarchivedAsset = selectedArchiveAssets.map((asset) => ({
          ...asset, 
          archived: true 
        }));

        // update redux after unarchive selected assets
        const updatedData = [...assetData, ...unarchivedAsset];
        dispatch(updateAssetData(updatedData));

        // update model product count in asset series redux after successfull deletion
        if (seriesData.length) {
          const updatedSeriesData = seriesData.map((value: Record<string, string>) => {
            // fetch deleted assets of same product name to reduc count
            const assets = selectedArchiveAssets.filter((obj: Record<string, string>) => obj.product_name === value.product_name);
            if (assets.length) {
              return {
                ...value,
                total_assets: Number(value.total_assets) + assets.length
              };
            }
            return value;
          });
          dispatch(updateAssetSeries(updatedSeriesData));
        }
        showToast(toast, "success", "Deleted success", "Selected Assets unArchived successfully");
      } else {
        showToast(toast, "error", "Error", "Failed to unArchive selected asset");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to unArchive selected assets");
      }
    } finally {
      setSelectedArchiveAssets([]);
      setShowSelectedArchive(false);
      await fetchArchivedData();
    }
  };
  
  const  handleRowClick =(rowData: { data?: { id?: string } })=>{
    if(loading) return;
    router.push({ pathname: "/asset-view", query: { value: rowData?.data?.id, type: "archive" }})
  }

  const handleDeleteAssetArchive = async (assetId: string) => {
    try {
      const companyIfricId = await getCompanyIfricId();
      if (companyIfricId) {
        const response = await deleteAsset(companyIfricId, assetId);
        if (response?.data.success) {
          setSelectedArchiveAssets([]);
          showToast(
            toast,
            "success",
            "Deleted success",
            "Archived Asset deleted successfully"
          );
          await fetchArchivedData();
        }
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to delete asset");
      }
    }
  };
    
  const handleDeleteAllAssetArchive = async () => {
    try {
      const assetIds = selectedArchiveAssets.map((asset) => asset.id);
      const response = await deleteSelectedAsset(assetIds);
      if (response && response.data.success) {
        showToast(toast, "success", "Deleted success", "Selected Assets deleted successfully");
        setSelectedArchiveAssets([]);
        setShowSelectedArchive(false);
        await fetchArchivedData();
      } else {
        showToast(toast, "error", "Error", "Failed to delete asset");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to delete all assets");
      }
    }
  };

useEffect(() => {
  const startRow = currentPage * selectedRowsPerPage + 1;
  const endRow =  selectedRowsPerPage *(currentPage + 1 );
  setRangeDisplay(`${startRow}-${endRow}`);
}, [currentPage, selectedRowsPerPage, archiveData]);

useEffect(()=>{
  const handleEsc = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      setSelectedArchiveAssets([]);
      setShowSelectedArchive(false);     
    } 
  };
  window.addEventListener("keydown", handleEsc);

  return () => {
    window.removeEventListener("keydown", handleEsc);
  };
},[archiveData])

useEffect(() => {
  const paginator = document.querySelector(".p-paginator");
  if (paginator) {
    let dropdownContainer = paginator.querySelector(".custom-paginator-dropdown");

    if (!dropdownContainer) {   
      dropdownContainer = document.createElement("div");
      dropdownContainer.classList.add("custom-paginator-dropdown");
      paginator.appendChild(dropdownContainer);
    }
    createRoot(dropdownContainer).render(paginatorDropdown);   
  }
}, [])

const emptyMessage = () => {
  return (
    <div className="products_empty_state_wrapper">
      <div>
        <div className="flex gap-2 align-items-center">
          <Image src="/products_empty_icon.svg" width={24} height={24} alt='No products icon' />
          { archiveDataLength === 0 ? t("overview:no_product_archive") : t("overview:empty_message_products")}
        </div>
        {archiveDataLength !== 0 && (
          <p style={{ fontSize: '16px', fontWeight: '400', color: '#95989A', marginTop: '-12px' }}>{t("overview:adjust_filter")}</p>
        )}
      </div>
    </div>
  )
}

  return (
    <>
      <ProductArchiveHeader
        enableReordering={enableReordering}
        setEnableReordering={setEnableReordering}
        selectedGroupOption={selectedGroupOption}
        setSelectedGroupOption={setSelectedGroupOption}
        globalFilterValue={globalFilterData}
        onFilter={onGlobalFilterChange}
        selectedFilters={selectedFilters}
        setSelectedFilters={setSelectedFilters}
        groupOptions={groupOptions}
        tableData={archiveData}
        activeTab={activeTab}
        expandedKeysByTab={expandedKeysByTab}
        setExpandedKeysByTab={setExpandedKeysByTab}
      />
      {
        checkboxContainer(
          t,
          selectedArchiveAssets,
          showSelectedArchive,
          setSelectedArchiveAssets,
          archiveData,
          setDeleteDialog,
          setDeleteAllDialog,
          setSelectedDeleteId,
          setSelectedDeleteName,
          undefined,
          undefined,
          undefined,
          activeTab,
          router,
          undefined,
          setUnArchiveDialogVisible,
          setUnArchiveAllDialogVisible,
          setSelectedArchiveId
        )
      }
        {showContextMenu && (
                <ContextMenu
                  model={menuModel}
                  ref={cm}
                  className='global_context_menu'
                  //onHide={() => setSelectedProduct(null)}
                />
         )}
        <DataTable
        emptyMessage={emptyMessage}
        value={loading ? Array.from({ length: 10 }, (_, i) => ({ id: i })) : filterArchiveData} 
       first={currentPage * Number(selectedRowsPerPage)}
        paginator
        paginatorClassName='product_table_pagination'
        reorderableColumns={enableReordering}
        selectionMode="checkbox" 
        rows={Number(selectedRowsPerPage)} 
        onPage={onPage}    
        className="custom-row-padding asset-dynamic-table asset-archive-table" 
        tableStyle={{
          width: "100%",
          overflow: "auto",  
        }}
        scrollable
        scrollHeight={`calc(100vh - 10px)`}
        onRowClick={(rowData)=> handleRowClick(rowData)}
        selection={selectedArchiveAssets}
        onSelectionChange={(e) => {
          if (Array.isArray(e.value)) {
             setSelectedArchiveAssets(e.value);
             setShowSelectedArchive(true);
             if(e.value.length > 0 ){
              const lastSelectedAsset:any = e.value[e.value.length - 1];
              setAssetSerialNumber(lastSelectedAsset.asset_serial_number);
            }
          }
        }}
        sortField="product_name"
        onContextMenu={(e) => cm.current.show(e.originalEvent)}
        contextMenuSelection={selectedProduct}
        onContextMenuSelectionChange={(e) => setSelectedProduct(e.value)}
        rowGroupMode={selectedGroupOption !== null ? "subheader" : undefined}
        rowGroupHeaderTemplate={(data) => {
          if (!selectedGroupOption) return null;
          let rowHeader;
          if (selectedGroupOption === "type") {
            rowHeader = data[selectedGroupOption]?.split("/").pop();
          } else if (
            selectedGroupOption === "brand"
          ) {
            rowHeader = data[selectedGroupOption];
          } else {
            rowHeader = data?.[selectedGroupOption];
          }
          return <>{selectedGroupOption !== null && rowHeader}</>;
        }}
        groupRowsBy={selectedGroupOption || undefined}
        filters={filters} 
        globalFilterFields={[
          'product_name',
          'type',
          'brand',
          'id',
          'batch_number',
          'created',
          'certificate'
        ]}
      >
        { archiveColumnConfig.map((col) => <Column key={col.columnKey} {...col} />)} 
         
      </DataTable>
      {unarchiveDialogVisible && (
        <UnArchiveDialog
          UnArchiveDialog={unarchiveDialogVisible}
          setArchiveDialog={setUnArchiveDialogVisible}
          selectedValue={selectedArchiveId}
          handleArchive={handleUnArchiveAsset}
          archiveItemName={assetserialnumber}
        />
      )}
      {unarchiveAllDialogVisible && (
        <UnArchiveDialog
          UnArchiveDialog={unarchiveAllDialogVisible}
          setArchiveDialog={setUnArchiveAllDialogVisible}
          selectedValue={""}
          handleArchive={handleUnArchiveAllAsset}
          archiveItemName={t("overview:all_archives")}
          selectedProducts={selectedArchiveAssets}
          isBulkArchive={true}
          activeTab={"Assets"}
        />
      )}
      {deleteDialog && (
        <DeleteDialog
          deleteDialog={deleteDialog}
          setDeleteDialog={setDeleteDialog}
          selectedValue={selectedDeleteId}
          handleDelete={handleDeleteAssetArchive}
          deleteItemName={assetserialnumber}
          activeTab={activeTab}
        />
      )}
      {deleteAllDialog && (
        <DeleteDialog
          deleteDialog={deleteAllDialog}
          setDeleteDialog={setDeleteAllDialog}
          selectedValue={""}
          handleDelete={handleDeleteAllAssetArchive}
          deleteItemName={t("overview:all_archives")}
          selectedProducts={selectedArchiveAssets}
          isBulkDelete={true}
          activeTab={activeTab}
        />
      )}
      <span className="pagination-range-display">{rangeDisplay} {t("overview:archives")} </span>
    </>
  );
}

export default ArchiveTable;