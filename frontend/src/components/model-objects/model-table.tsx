
import { productNameHeader, productTypeHeader,assetTypeBodyTemplate, brandBodyTemplate, brandHeader, certificateBodyTemplate, 
  certificateHeader, createdAtBodyTemplate, createdHeader, productNameBodyTemplate,
   ProductsHeader, skuBodyTemplate, skuHeader ,productsBodyTemplate,
   pdtFlagBodyTemplate,
   PdtHeader,
   created} from '@/utility/model-table';
import moment from 'moment';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import React, { useEffect, useRef, useState } from 'react';
import "@/styles/asset-overview.css"
import "@/styles/asset-overview/model-table.css"
import { ContextMenu } from 'primereact/contextmenu';
import { useRouter } from 'next/router';
import { FiCopy, FiEdit3 } from 'react-icons/fi';
import { RiDeleteBinLine } from 'react-icons/ri';
import { IoEyeOutline } from 'react-icons/io5';
import { Asset } from '@/interfaces/assetTypes';
// import CloneDialogAssetSeries from '../assetSeries/clone-asset-series-dialog';
import DeleteDialog from '../assetOverview/delete-dialog';
import { showToast } from '@/utility/toast';
import { createRoot } from 'react-dom/client';
import Image from 'next/image';
import CloneDialog from '../assetOverview/clone-dialog';
import { customAccessTemplate } from "@/utility/restriction";
import { Skeleton } from 'primereact/skeleton';

const ModelTable:React.FC<any> = ({
  currentPage,
  selectedRowsPerPage,
  enableReordering,
  selectedAssets,
  setSelectedAssets,
  handleSelect,
  setShowSelectedAsset,
  setSelectedProduct,
  selectedProduct,
  cm,
  t,
  selectedGroupOption,
  toggleColor,
  isBlue,
  assetsData,
  activeTab,
  actionItemsTemplate,
  accessgroupIndexDb,
  handleDeleteModelObject,
  onPage,
  toast,
  showOverviewCards,
  paginatorDropdown,
  seriesDataLength,
  loaded
}) => {

  const [rangeDisplay, setRangeDisplay] = useState('');
  const [showContextMenu, setShowContextMenu] = useState(true);
  const [selectedClone, setSelectedClone] = useState<Asset | null>(null);
  const [cloneDialog, setCloneDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const router = useRouter();
  const encodedProductName = encodeURIComponent(selectedProduct && selectedProduct?.product_name);
  const loading = !loaded;

  useEffect(() => {
    const startRow = currentPage * selectedRowsPerPage + 1;
    const endRow =  selectedRowsPerPage *(currentPage + 1 );
    setRangeDisplay(`${startRow}-${endRow}`);
  }, [currentPage, selectedRowsPerPage, assetsData]);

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

  const rowSkeleton = (width: string = "100%") => (
      <Skeleton width={width} height="1rem" borderRadius="10px" />
    );
 
  const columnConfig = [
    {
      selectionMode: "multiple" as "multiple",
      headerStyle: { width: "3rem" },
      columnKey: "modelSelectCheckBox",
      body: loading ? rowSkeleton() : undefined
    },
    {
      columnKey: "productName",
      field: `product_name`,
      // header: productNameHeader(t, toggleColor, isBlue),
      header: t("overview:product_model_name"),
      body: loading ? rowSkeleton() : productNameBodyTemplate,
      // sortable: true,
      // headerStyle: { width: "25rem" },
    },
    {
      columnKey: "type",
      field: "type",
      header: productTypeHeader(t),
      body: loading ? rowSkeleton() : assetTypeBodyTemplate,
      // sortable: true,
      // headerStyle: { width: "23rem" },
    },
    {
      columnKey: "pdtFlag",
      field: "isPDT",
      // header: PdtHeader(t),
      header: t("overview:label_name"),
      body: loading ? rowSkeleton() : pdtFlagBodyTemplate,
      // sortable: true
    },
    {
      columnKey: "brand",
      field: `brand`,
      header: brandHeader(t, toggleColor, isBlue),
      body: loading ? rowSkeleton() : brandBodyTemplate,
      // sortable: true,
      sortFunction: (e) => {
        const sortedData = [...e.data]; // Create a shallow copy to avoid modifying the original array
        sortedData.sort((a, b) => {
          const aData = a.modelObject?.properties["brand"] || null;
          const bData = b.modelObject?.properties["brand"] || null;
          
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
      body: loading ? rowSkeleton() : skuBodyTemplate,
      // sortable: true,
      //  headerStyle: { width: "23rem" },
      sortFunction: (e) => {
        const sortedData = [...e.data]; 
        sortedData.sort((a, b) => {
          const aData = a.modelObject?.properties?.stock_keeping_unit || "";
          const bData = b.modelObject?.properties?.stock_keeping_unit || "";
          return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
        });
        return sortedData;
      }
    },
    {
      columnKey: "created",
      field: "created_date",
      // header: PdtHeader(t),
      header: t("overview:created_date"),
      body: loading ? rowSkeleton() : created,
      // sortable: true
    },
    {
      columnKey: "Products",
      field: "products",
      header: ProductsHeader(t),
      body: loading ? rowSkeleton() : productsBodyTemplate,
      // sortable: true,
      sortFunction: (e) => {
        const sortedData = [...e.data];
    
        sortedData.sort((a, b) => {
          const aData = a.total_assets ?? 0; 
          const bData = b.total_assets ?? 0;
    
          return e.order === 1 ? aData - bData : bData - aData;
        });
    
        return sortedData;
      }
    },
    {
      columnKey: "actions",
      body: loading ? rowSkeleton() : actionItemsTemplate,
    }
  ];
  
  const encodeProductName = encodeURIComponent(selectedProduct && selectedProduct?.product_name);

  const menuModel = [
    {
      label:t("overview:menu_item_9"),
      icon: <img src="/menu-model/product-icon.svg" alt="Edit"  />,
      command :()=>{
       router.push({
          pathname: "/asset/create/create-pdt",
          query: { 
            type: selectedProduct?.modelObject?.type,
            product_name: selectedProduct?.product_name
          }
        });
      },
      template: customAccessTemplate(t("overview:menu_item_9"),
      <img src="/menu-model/product-icon.svg" alt="Edit"  />,
      accessgroupIndexDb?.access_group?.create
      ),
      disabled: !accessgroupIndexDb?.access_group?.create || !selectedProduct?.modelObject?.isPDT,
    },
    ...(!selectedProduct?.modelObject?.isPDT
    ? [{ 
        label: t("overview:menu_item_11"),
        icon: <img src="/menu-model/edit-icon.svg" alt="generatepdt" width={16} height={16} />,
        command: () => {
          router.push(`/model-object/edit/${encodeProductName}?type=model-edit&source=generate-pdt`);
        },
      }]
    : []),
    // {
    //   label:"Auto Cert. On",
    //   icon: <img src="/menu-model/onhover/auto-cert-on.svg" alt="Auto Cert. On"  />,
    //   command :()=>{

    //   }
    // },
    // {
    //   label:"Bulk Print QR",
    //   icon: <img src="/menu-model/print-icon.svg" alt="Print" width={16} height={16} />,
    //   command :()=>{

    //   }
    // },

    {
      label: t("overview:menu_item_3"),
      icon: <img src="/menu-model/edit-icon.svg" alt="Edit"  />,
      command: () => {
        if (activeTab === "Active") {
          router.push(`/model-object/edit/${encodeProductName}?type=model-edit`)
        }
      },
      template: customAccessTemplate(t("overview:menu_item_3"),
      <img src="/menu-model/edit-icon.svg" alt="Edit"  />,
      accessgroupIndexDb?.access_group?.update
      ),
      disabled: !accessgroupIndexDb?.access_group?.update || !selectedProduct?.modelObject?.isPDT,
    },
    {
      label: t("overview:menu_item_4"),
      icon: <img src="/menu-model/copy-icon.svg" alt="Copy" width={16} height={16} />,
      command: () => {
        if (selectedProduct && accessgroupIndexDb?.access_group?.create) {
          setSelectedClone(selectedProduct);
          setCloneDialog(true);
        } else {
          showToast(toast, "error", "Access Denied", "You don't have permission to clone");
        }
      },
      template: customAccessTemplate(t("overview:menu_item_4"),
      <img src="/menu-model/copy-icon.svg" alt="Copy" width={16} height={16} />,
      accessgroupIndexDb?.access_group?.create
      ),
      disabled: !accessgroupIndexDb?.access_group?.create || !selectedProduct?.modelObject?.isPDT,
    },
    {
      label: t("overview:menu_item_6"),
      icon: <img src="/menu-model/delete-icon.svg" alt="Copy" width={16} height={16} />,
      command: () => {
        if (accessgroupIndexDb?.access_group?.delete) {
        if (activeTab === "Active") {
          setDeleteDialog(true);
          }
        } else {
          showToast(toast, "error", "Access Denied", "You don't have permission to delete");
        }
      },
      template: customAccessTemplate(t("overview:menu_item_6"),
      <img src="/menu-model/delete-icon.svg" alt="Copy" width={16} height={16} />,
      accessgroupIndexDb?.access_group?.delete
      ),
      disabled: !accessgroupIndexDb?.access_group?.delete || !selectedProduct?.modelObject?.isPDT,
    },
    {
      label: t("overview:menu_item_5"),
      icon: <IoEyeOutline />,
      command: () => {
        router.push({ pathname: "/model-object/product-model-view", query: { value: encodedProductName, type: "model"} })
      },
      template: customAccessTemplate(t("overview:menu_item_5"),
      <IoEyeOutline />,
      accessgroupIndexDb?.access_group?.read
      ),
      disabled: !accessgroupIndexDb?.access_group?.read,
    },
    {
      label: t("overview:menu_item_7"),
      icon: <IoEyeOutline />,
      // command: () => {
      //   router.push(`/asset-series-details/${encodeProductName}`); 
      // },
      template: customAccessTemplate(t("overview:menu_item_7"),
      <IoEyeOutline />,
      accessgroupIndexDb?.access_group?.read
      ),
      disabled: !accessgroupIndexDb?.access_group?.read,
    },
  ];

  const emptyMessage = () => {
    return (
      <div className="products_empty_state_wrapper">
        <div>
          <div className="flex gap-2 align-items-center">
            <Image src="/products_empty_icon.svg" width={24} height={24} alt='No products icon' />
            {seriesDataLength === 0 ?
              t("overview:empty_message") : t("overview:empty_message_product_model")
            }
          </div>
          {seriesDataLength === 0 ?
            <div className="flex justify-center">
              <button className="global-button" onClick={()=>router.push("/model-object/pdt-model")}>{t("overview:create_model")}</button>
            </div> : <p style={{fontSize: '16px', fontWeight: '400', color: '#95989A', marginTop: '-12px'}}>{t("overview:adjust_filter")}</p>
          }
        </div>
      </div>
    )
  }

  return (
   <>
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
        value={loading ? Array.from({ length: 10 }, (_, i) => ({ id: i })) : assetsData}
        first={currentPage * Number(selectedRowsPerPage)}
        onPage={onPage}
        paginator
        paginatorClassName="product_table_pagination"
        reorderableColumns={enableReordering}
        selectionMode="checkbox" 
        rows={Number(selectedRowsPerPage)}   
        className={`custom-row-padding asset-dynamic-table model-data-table  ${
          showOverviewCards ? "show-overview" : "hide-overview"
        }`}
        tableStyle={{
          width: "calc(100vw- 500px)",
          // overflow: "auto"
        }}
        scrollable
        // scrollHeight={`calc(100vh - 10px)`}
        onRowClick={(rowData)=>{ if(loading) return;
         return  router.push(`/asset-series-details/${encodeURIComponent(rowData?.data?.modelObject?.product_name)}`)
        } }
        selection={selectedAssets}
        onSelectionChange={(e) => {
          if (Array.isArray(e.value)) {
            setSelectedAssets(e.value);
            setShowSelectedAsset(true);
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
            rowHeader = data?.modelObject[selectedGroupOption]?.split("/").pop();
          } else if (
            selectedGroupOption === "properties.brand"
          ) {
            rowHeader = data?.modelObject?.properties["brand"] || null;
          } else if(selectedGroupOption === "meta_data.created_at") {
            rowHeader = data?.modelObject?.meta_data?.created_at ?? null;
          } else if(selectedGroupOption === "meta_data.updated_at") {
            rowHeader = data?.modelObject?.meta_data?.updated_at ?? null;
          }
          return <>{selectedGroupOption !== null && rowHeader}</>;
        }}
        groupRowsBy={
          selectedGroupOption 
            ? selectedGroupOption.startsWith("meta_data.") || selectedGroupOption === "type"
              ? `modelObject.${selectedGroupOption}` 
              : "modelObject.properties.brand"
            : undefined
        }
      >
        { columnConfig.map((col) => (
              <Column key={col.columnKey} {...col} />
            ))}
      </DataTable>
      <span className="model-pagination-range-display">{rangeDisplay} {t("series:second_head_text")}</span>
      {cloneDialog && selectedClone && (
        <CloneDialog
          cloneDialog={cloneDialog}
          setCloneDialog={setCloneDialog}
          selectedProduct={{ ...selectedClone }}
          modelClone={true}
        />
      )}
      <DeleteDialog
        deleteDialog={deleteDialog}
        setDeleteDialog={setDeleteDialog}
        selectedValue={selectedProduct?.product_name}
        handleDelete={handleDeleteModelObject}
        deleteItemName={selectedProduct?.product_name}
      />
   </>
  )
}

export default ModelTable;