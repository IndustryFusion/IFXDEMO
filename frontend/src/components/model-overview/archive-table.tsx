
import { DataTable } from 'primereact/datatable';
import React, { useEffect, useRef, useState } from 'react'
import ProductArchiveHeader from '../tableHeaders/product-archive-header';
import { Product } from '@/interfaces/assetTypes';
import { useTranslation } from 'react-i18next';
import { FilterMatchMode } from 'primereact/api';
import "@/styles/asset-overview.css"
import "@/styles/asset-overview/model-table.css"
import { productNameHeader, productTypeHeader, brandHeader, 
  certificateHeader, createdHeader,
   ProductsHeader,  skuHeader,
   PdtHeader,
   draftProductNameHeader,
   createdAtBodyTemplateModelArchive,
   flagBodyTemplate,
   createdAtBodyTemplate
   } from '@/utility/model-table';

import { Column } from 'primereact/column';
import { fetchModelArchiveData, filterArchiveProducts, filterDraftProducts } from '@/utility/asset-series';
import { productNameBodyTemplate,assetTypeBodyTemplate, brandBodyTemplate, skuBodyTemplate,productsBodyTemplate } from '@/utility/archive-table';
import { ContextMenu } from 'primereact/contextmenu';
import { IoEyeOutline } from 'react-icons/io5';
import ModelAcrhiveHeader from '../tableHeaders/model-archive-header';
import { useRouter } from 'next/router';
import { showToast } from '@/utility/toast';
import DeleteDialog from '../assetOverview/delete-dialog';
import UnArchiveDialog from "../assetOverview/unarchive-dialog";
import { updateAssetSeries, selectAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import { unarchiveModelObject } from '@/utility/asset';
import { createRoot } from 'react-dom/client';
import Image from 'next/image';
import { customAccessTemplate } from "@/utility/restriction";
import { Skeleton } from 'primereact/skeleton';
import { updateAssetData } from "@/redux/asset/assetsSlice";

const ArchiveTable:React.FC<any> = ({activeTab,archiveData, 
  paginatorDropdown, onPage, currentPage, selectedRowsPerPage, accessgroupIndexDb, handleDeleteModelObject, toast, archiveDataLength, fetchArchiveData, isLoading
}) => {
  // const [archiveData, setArchiveData] = useState([]);
  const [enableReordering, setEnableReordering] = useState(false);
  const [selectedGroupOption, setSelectedGroupOption] = useState(null);
  const [selectedFilters, setSelectedFilters] = useState({});
  const [globalFilterData, setGlobalFilterData] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [filters, setFilters] = useState({
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
    product_name: { value: null, matchMode: FilterMatchMode.CONTAINS },
    type: { value: null, matchMode: FilterMatchMode.STARTS_WITH },
    brand: { value: null, matchMode: FilterMatchMode.CONTAINS },
    sku:{ value: null, matchMode: FilterMatchMode.CONTAINS },
  });
  const groupOptions =[
    { label: "Product Type", value: "type" },
    { label: "Brand", value: "properties.brand" },
    { label: "Archived Date", value: "meta_data.archived_at" }
  ];
  const [isBlue, setIsBlue] = useState(false);
  const cm = useRef<any>(null);
  const { t } = useTranslation(["overview", "placeholder"]);
  const [rangeDisplay, setRangeDisplay] = useState('');
  const [loading, setLoading] = useState(true);
  const [showContextMenu, setShowContextMenu] = useState(true);
  const router = useRouter();
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [unarchiveDialogVisible, setUnArchiveDialogVisible] = useState<boolean>(false);
  const seriesData = useSelector(selectAssetSeries);
  const dispatch = useDispatch<AppDispatch>();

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
  }, []);

  const filterArchiveModels = filterArchiveProducts(
    archiveData,
    selectedFilters,
    activeTab
  );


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

const rowSkeleton = (width: string = "100%") => (
      <Skeleton width={width} height="1rem" borderRadius="10px" />
 );
  
const archiveColumnConfig = [
  {
    selectionMode: "multiple" as "multiple",
    headerStyle: { width: "3rem" },
    columnKey: "modelSelectCheckBox",
    body: isLoading ? rowSkeleton() : undefined
  },
  {
    columnKey: "productName",
    field: "product_name",
    header: draftProductNameHeader(t, toggleColor, isBlue),
    body: isLoading ? rowSkeleton() : productNameBodyTemplate, // Ensure this is correctly set
    sortable: true,
    // headerStyle: { width: "25rem" },
  },
  {
    columnKey: "type",
    field: "type",
    header: productTypeHeader(t),
    body: isLoading ? rowSkeleton() : assetTypeBodyTemplate,
    sortable: true,
    // headerStyle: { width: "23rem" },
  },
  {
    columnKey: "pdtFlag",
    field: "isPDT",
    header: PdtHeader(t),
    body: isLoading ? rowSkeleton() : flagBodyTemplate,
    // sortable: true
  },
  {
    columnKey: "brand",
    field: `brand`,
    header: brandHeader(t, toggleColor, isBlue),
   body: isLoading ? rowSkeleton() : brandBodyTemplate,
    sortable: true,
    sortFunction: (e) => {
      const sortedData = [...e.data]; // Create a shallow copy to avoid modifying the original array
      sortedData.sort((a, b) => {
        const aData = a.properties["brand"] || null;
        const bData = b.properties["brand"] || null;
        
        if (aData === null && bData === null) return 0; 
        if (aData === null) return e.order === 1 ? 1 : -1; 
        if (bData === null) return e.order === 1 ? -1 : 1; 

        return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
      });
      return sortedData;
    }
  },
  {
    columnKey: "sku",
    field: "sku",
    header: skuHeader(),
    body: isLoading ? rowSkeleton() : skuBodyTemplate,
    sortable: true,
    sortFunction: (e) => {
      const sortedData = [...e.data]; 
      sortedData.sort((a, b) => {
        const aData = a.properties?.stock_keeping_unit || "";
        const bData = b.properties?.stock_keeping_unit || "";
        return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
      });
      return sortedData;
    }
  },
  // {
  //   columnKey: "pdtFlag",
  //   field: "isPDT",
  //   header: PdtHeader(t),
  //   body: pdtFlagBodyTemplate,
  //   sortable: true
  // },
  {
    columnKey: "created",
    field: "created_date",
    // header: PdtHeader(t),
    header: "Created Date",
    body: isLoading ? rowSkeleton() : createdAtBodyTemplateModelArchive,
    // sortable: true
  },
  {
    columnKey: "Products",
    field: "products",
    header: ProductsHeader(t),
    body: isLoading ? rowSkeleton() : productsBodyTemplate,
    sortable: true,
    sortFunction: (e) => {
      const sortedData = [...e.data];
  
      sortedData.sort((a, b) => {
        const aData = a.asset_count ?? 0; 
        const bData = b.asset_count ?? 0;
  
        return e.order === 1 ? aData - bData : bData - aData;
      });
  
      return sortedData;
    }
  },
  {
    columnKey: "actions",
    body: isLoading ? rowSkeleton() : actionItemsTemplate,
  }
];
 
useEffect(() => {
  const startRow = currentPage * selectedRowsPerPage + 1;
  const endRow =  selectedRowsPerPage *(currentPage + 1 );
  setRangeDisplay(`${startRow}-${endRow}`);
}, [currentPage, selectedRowsPerPage, archiveData]);


  const menuModel = [
    {
      label: t("overview:menu_item_6"),
      icon: <img src="/menu-model/delete-icon.svg" alt="Copy" width={16} height={16} />,
      command: () => {
        if (accessgroupIndexDb?.access_group?.delete) {
          setDeleteDialog(true);
        } else {
          showToast(toast, "error", "Access Denied", "You don't have permission to delete");
        }
      },
      template: customAccessTemplate(t("overview:menu_item_6"),
      <img src="/menu-model/delete-icon.svg" alt="Copy" width={16} height={16} />,
      accessgroupIndexDb?.access_group?.delete
      ),
      disabled: !accessgroupIndexDb?.access_group?.delete || !selectedProduct?.isPDT,
    },
    {
      label: t("overview:menu_item_5"),
      icon: <IoEyeOutline />,
       command: () => {
        const encodedProductName = selectedProduct ? encodeURIComponent(selectedProduct?.product_name) : "";
        router.push({ pathname: "/asset-series/model-view", query: { value: encodedProductName, type: "modelArchive"} })
      },
      template: customAccessTemplate(t("overview:menu_item_5"),
      <IoEyeOutline />,
      accessgroupIndexDb?.access_group?.read
      ),
      disabled: !accessgroupIndexDb?.access_group?.read,
    },
    {
      label: t("overview:menu_item_8"),
      icon: <img src="/menu-model/unarchive-icon.svg" alt="unarchive" width={16} height={16} />,
      command: () => {
        setUnArchiveDialogVisible(true);
      },
      template: customAccessTemplate(t("overview:menu_item_8"),
      <img src="/menu-model/unarchive-icon.svg" alt="unarchive" width={16} height={16} />,
      accessgroupIndexDb?.access_group?.delete
      ),
      disabled: !accessgroupIndexDb?.access_group?.delete || !selectedProduct?.isPDT,
    }
  ];

  const handleUnArchiveModel = async () => {
    try {
      if(selectedProduct){
        const response = await unarchiveModelObject(selectedProduct.product_name);
      
        if (response?.data) {        
          // update model product in asset series redux after successfull unarchive
          if (seriesData.length) {
            const updatedSeriesData = [ 
              {
                "modelObject": {
                  "_id": selectedProduct._id,
                  "type": selectedProduct.type,
                  "product_name": selectedProduct.product_name,
                  "company_id": selectedProduct.company_id,
                  "properties": selectedProduct.properties
                },
                "product_name": selectedProduct.product_name,
                "asset_manufacturer_name": selectedProduct.properties?.asset_manufacturer_name ? selectedProduct.properties.asset_manufacturer_name : '',
                "product_image": selectedProduct.properties?.product_image ? selectedProduct.properties.product_image : null,
                "total_assets": selectedProduct.asset_count,
                "total_digital_twin": 0
              }, 
              ...seriesData
            ];
            dispatch(updateAssetSeries(updatedSeriesData));
          }

          showToast(
            toast,
            "success",
            "Deleted success",
            "Product UnArchived successfully"
          );
        } else {
          showToast(toast, "error", "Error", "Failed to unArchive product");
        }
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to unArchive product");
      }
    } finally {
      await fetchArchiveData();
      dispatch(updateAssetData([]));
    }
  };

  const emptyMessage = () => {
    return (
      <div className="products_empty_state_wrapper">
        <div>
          <div className="flex gap-2 align-items-center">
            <Image src="/products_empty_icon.svg" width={24} height={24} alt='No products icon' />
            { archiveDataLength === 0 ? t("overview:no_model_archive") : t("overview:empty_message_product_model")}
          </div>
          {archiveDataLength !== 0 && (
            <p style={{ fontSize: '16px', fontWeight: '400', color: '#95989A', marginTop: '-12px' }}>{t("overview:adjust_filter")}</p>
          )}
        </div>
      </div>
    )
  }
  const  handleRowClick =(rowData: { data?: { product_name?: string } })=>{
    if(isLoading) return;
    const encodedProductName = rowData ? encodeURIComponent(rowData?.data?.product_name) ?? "" : "";
    router.push(`/asset-series-details/${encodedProductName}`);
    }

  return (
    <> 
	 <ModelAcrhiveHeader
        enableReordering={enableReordering}
        setEnableReordering={setEnableReordering}
        globalFilterValue ={globalFilterData}
        onFilter={onGlobalFilterChange}
        selectedFilters={selectedFilters}
        setSelectedFilters={setSelectedFilters}
        activeTab={activeTab}
        assetData={archiveData}
        selectedGroupOption ={selectedGroupOption}
        setSelectedGroupOption={setSelectedGroupOption}
        groupOptions={groupOptions}
      />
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
       selectionMode="checkbox" 
      value={isLoading ? Array.from({ length: 10 }, (_, i) => ({ id: i })) : filterArchiveModels} 
      first={currentPage * Number(selectedRowsPerPage)}
      paginator
      paginatorClassName='product_table_pagination'
      reorderableColumns={enableReordering}
      rows={Number(selectedRowsPerPage)} 
      onPage={onPage}
      onRowClick={(rowData => handleRowClick(rowData))}
      className="custom-row-padding asset-dynamic-table asset-archive-table" 
      tableStyle={{
        width: "100%",
        overflow: "auto",  
      }}
      sortField="product_name"
      scrollable
      scrollHeight={`calc(100vh - 10px)`}
      rowGroupMode={selectedGroupOption !== null ? "subheader" : undefined}
        rowGroupHeaderTemplate={(data) => {
          if (!selectedGroupOption) return null;
          let rowHeader;
          if (selectedGroupOption === "type") {
            rowHeader = data?.[selectedGroupOption]?.split("/").pop();
          } else if (selectedGroupOption === "properties.brand") {
            rowHeader = data?.properties?.["brand"] || null;
          } else if (selectedGroupOption === "properties.brand") {
            rowHeader = data?.properties?.["brand"] || data?.properties?.["eclass:brand"] || null;
          } else if(selectedGroupOption === "meta_data.archived_at") {
            rowHeader = data?.meta_data?.archived_at;
          }
          return <>{selectedGroupOption !== null && rowHeader}</>;
        }}
        groupRowsBy={selectedGroupOption || undefined}
        filters={filters} 
        globalFilterFields={[
          'product_name',
          'type',
          'brand',
          'sku'
        ]}
      >
     { archiveColumnConfig.map((col) => <Column key={col.columnKey} {...col} />)} 
     </DataTable>
     <DeleteDialog
        deleteDialog={deleteDialog}
        setDeleteDialog={setDeleteDialog}
        selectedValue={selectedProduct?.product_name}
        handleDelete={handleDeleteModelObject}
        deleteItemName={selectedProduct?.product_name}
        activeTab={activeTab}
      />
      <UnArchiveDialog
        UnArchiveDialog={unarchiveDialogVisible}
        setArchiveDialog={setUnArchiveDialogVisible}
        selectedValue={selectedProduct?.product_name}
        handleArchive={handleUnArchiveModel}
        archiveItemName={selectedProduct?.product_name}
        activeTab={activeTab}
      />
      <span className="pagination-range-display">{rangeDisplay} {t("overview:second_header_text")} </span>
    </>
  );
}


export default ArchiveTable;