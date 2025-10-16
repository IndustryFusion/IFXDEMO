
import {  productNameHeader, productTypeHeader,brandHeader, certificateHeader, createdHeader,ProductsHeader, skuHeader, pdtFlagBodyTemplate, pdtModelDraftFlagTemplate} from '@/utility/model-table';
import moment from 'moment';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import React, { useEffect, useState } from 'react';
import "@/styles/asset-overview.css"
import "@/styles/asset-overview/model-table.css"
import { ContextMenu } from 'primereact/contextmenu';
import { useRouter } from 'next/router';
import { FiCopy, FiEdit3 } from 'react-icons/fi';
import { RiDeleteBinLine } from 'react-icons/ri';
import { IoEyeOutline } from 'react-icons/io5';
import { Asset } from '@/interfaces/assetTypes';
import CloneDialogAssetSeries from '../assetSeries/clone-asset-series-dialog';
import DeleteDialog from '../assetOverview/delete-dialog';
import { showToast } from '@/utility/toast';
import { assetTypeBodyTemplate, brandBodyTemplate, createdAtBodyTemplate, getProductName, productNameBodyTemplate, skuBodyTemplate } from '@/utility/model-drafts';
import { Tooltip } from "primereact/tooltip";
import { createRoot } from 'react-dom/client';
import CloneDialog from "@/components/assetOverview/clone-dialog";
import Image from 'next/image';
import { customAccessTemplate } from "@/utility/restriction";
import { Skeleton } from 'primereact/skeleton';

const DraftsTable:React.FC<any> = ({
  currentPage,
  selectedRowsPerPage,
  enableDraftReordering,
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
  paginatorDropdown, draftsDataLength, isLoading
}) => {

  const [rangeDisplay, setRangeDisplay] = useState('');
  const [showContextMenu, setShowContextMenu] = useState(true);
  const [selectedClone, setSelectedClone] = useState<Asset | null>(null);
  const [cloneDialog, setCloneDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const router = useRouter();
  const [selectedDeleteName, setSelectedDeleteName] = useState("");

 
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
      body: isLoading ? rowSkeleton() : undefined
    },
    {
      columnKey: "productName",
      field: `product_name`,
      header: productNameHeader(t, toggleColor, isBlue),
      body: isLoading ? rowSkeleton() : productNameBodyTemplate,
      sortable: true,
      // headerStyle: { width: "26rem" },
      sortFunction: (e) => {
        const sortedData = [...e.data]; // Create a shallow copy to avoid modifying a read-only array
    
        sortedData.sort((a, b) => {
          const aData = getProductName(a?.properties?.product_name);
          const bData = getProductName(b?.properties?.product_name);
    
          return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
        });
    
        return sortedData;
      }
    },
    {
      columnKey: "type",
      field: "type",
      header: productTypeHeader(t),
      body: isLoading ? rowSkeleton() : assetTypeBodyTemplate,
      sortable: true,
    },
    {
      columnKey: "pdtFlag",
      field: "isPDT",
      // header: PdtHeader(t),
      header: t("overview:label_name"),
      body: isLoading ? rowSkeleton() : pdtModelDraftFlagTemplate,
      // sortable: true
    },
    {
      columnKey: "brand",
      field: `brand`,
      header: brandHeader(t, toggleColor, isBlue),
      body: isLoading ? rowSkeleton() : brandBodyTemplate,
      sortable: true,
      sortFunction: (e) => {
        e.data.sort((a, b) => {
          const aData = a.properties["brand"];
          const bData = b.properties["brand"];
    
          if (e.order === 1) {
            return aData?.localeCompare(bData);
          } else {
            return bData?.localeCompare(aData);
          }
        });
        return e.data;
      }
    },
    {
      columnKey: "sku",
      field: "sku",
      header: skuHeader(),
      body: isLoading ? rowSkeleton() : skuBodyTemplate,
      sortable: true,
      sortFunction: (e) => {
        const sortedData = [...e.data].sort((a, b) => {
          const aSku = a?.properties?.stock_keeping_unit || "";
          const bSku = b?.properties?.stock_keeping_unit || "";
    
          return e.order === 1 ? aSku.localeCompare(bSku) : bSku.localeCompare(aSku);
        });
        return sortedData;
      }
    },
    {
      columnKey: "created",
      field: `created`,
      header: createdHeader(t),
      body: isLoading ? rowSkeleton() : createdAtBodyTemplate,
      sortable: true,
      sortFunction: (e) => {
        const sortedData = [...e.data].sort((a, b) => {
          const aDate = moment(a?.created_at, moment.ISO_8601, true);
          const bDate = moment(b?.created_at, moment.ISO_8601, true);
    
          if (!aDate.isValid() || !bDate.isValid()) return 0;
    
          return e.order === 1 ? aDate.valueOf() - bDate.valueOf() : bDate.valueOf() - aDate.valueOf();
        });
    
        return sortedData;
      }
    } ,
    {
      columnKey: "actions",
      body: isLoading ? rowSkeleton() : actionItemsTemplate,
    },
   
  ];

 
  const encodeProductName = encodeURIComponent(selectedProduct && selectedProduct?.product_name);


  const menuModel = [
    {
      label: t('overview:menu_item_3'),
      icon: <FiEdit3 />,
      command: () => {
        if (selectedProduct && selectedProduct.draft_name) {
          const encodedDraftName = encodeURIComponent(selectedProduct.draft_name);
          router.push(`/model-object/edit/${encodedDraftName}?type=draft-edit`);
        } else {
          showToast(toast, "error", "Error", "No draft selected for editing");
        }
        },
      template: customAccessTemplate(t("overview:menu_item_3"),
      <FiEdit3 />,
      accessgroupIndexDb?.access_group?.update
      ),
      disabled: !accessgroupIndexDb?.access_group?.update,
    },
    {
      label: t('overview:menu_item_4'),
      icon: <img src="/menu-model/copy-icon.svg" alt="Copy" width={16} height={16} />,
      command: () => {
        if (selectedProduct && accessgroupIndexDb?.access_group?.create) {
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
      template: customAccessTemplate(t("overview:menu_item_4"),
      <img src="/menu-model/copy-icon.svg" alt="Copy" width={16} height={16} />,
      accessgroupIndexDb?.access_group?.create
      ),
      disabled: !accessgroupIndexDb?.access_group?.create,
    },
    {
      label: t("overview:menu_item_6"),
      icon: <RiDeleteBinLine />,
      command: () => {
        if(selectedProduct) {
          setDeleteDialog(true);
          setSelectedDeleteName(selectedProduct?.draft_name);
        }
      },
      template: customAccessTemplate(t("overview:menu_item_6"),
      <RiDeleteBinLine />,
      accessgroupIndexDb?.access_group?.delete
      ),
      disabled: !accessgroupIndexDb?.access_group?.delete,
    },
    {
      label: t("overview:menu_item_5"),
      icon: <IoEyeOutline />,
      command: () => {
        const encodedProductName = selectedProduct ? encodeURIComponent(selectedProduct?.draft_name) : "";
        router.push({ pathname: "/model-object/product-model-view", query: { value: encodedProductName, type: "draft"} })
      },
      template: customAccessTemplate(t("overview:menu_item_5"),
      <IoEyeOutline />,
      accessgroupIndexDb?.access_group?.read
      ),
      disabled: !accessgroupIndexDb?.access_group?.read,
    },
    // {
    //   label: "Model View",
    //   icon: <IoEyeOutline />,
    //   command: () => {
        
    //   },
    // },
  ];

  const emptyMessage = () => {
    return (
      <div className="products_empty_state_wrapper">
        <div>
          <div className="flex gap-2 align-items-center">
            <Image src="/products_empty_icon.svg" width={24} height={24} alt='No products icon' />
            {t("overview:no_model_drafts")}
          </div>
          {draftsDataLength !== 0 && (
            <p style={{ fontSize: '16px', fontWeight: '400', color: '#95989A', marginTop: '-12px' }}>{t("overview:adjust_filter")}</p>
          )}
        </div>
      </div>
    )
  }

  const  handleRowClick =(rowData: { data?: { draft_name?: string } })=>{
    if(isLoading) return;
    const encodedDraftName = rowData ? encodeURIComponent(rowData?.data?.draft_name ?? "") : "";
    router.push(`/model-object/edit/${encodedDraftName}?type=draft-edit`);
  }

  return (
   <>
    <Tooltip />
        {showContextMenu && (
                <>
                  <Tooltip target=".custom_tooltip" />
                  <ContextMenu
                        model={menuModel}
                        ref={cm}
                        className='global_context_menu'
                        //onHide={() => setSelectedProduct(null)}
                      />
                </>
        )}
      <DataTable
        emptyMessage={emptyMessage}
        value={isLoading ? Array.from({ length: 10 }, (_, i) => ({ id: i })) : assetsData}// Use the fetched assets as the data source
        first={currentPage * Number(selectedRowsPerPage)}
        onPage={onPage}
        paginator
        paginatorClassName="product_table_pagination"
        reorderableColumns={enableDraftReordering}
        selectionMode="checkbox" 
        rows={Number(selectedRowsPerPage)}     
        className="custom-row-padding asset-dynamic-table model-table"
        tableStyle={{
          width: "100%",
          overflow: "auto"

        }}
        scrollable
        scrollHeight={`calc(100vh - 10px)`}
        onRowClick={(rowData) => handleRowClick(rowData)}
        selection={selectedAssets}
        onSelectionChange={(e) => {
          if (Array.isArray(e.value)) {
             setSelectedAssets(e.value);
            setShowSelectedAsset(true);
          }
        }}
        onContextMenu={(e) => cm.current.show(e.originalEvent)}
        contextMenuSelection={selectedProduct}
        onContextMenuSelectionChange={(e) => setSelectedProduct(e.value)}
        rowGroupMode={selectedGroupOption !== null ? "subheader" : undefined}
        rowGroupHeaderTemplate={(data) => {
          if (!selectedGroupOption) return null;
          let rowHeader;
          if (selectedGroupOption === "type") {
            rowHeader = data?.[selectedGroupOption]?.split("/").pop();
            //console.log("when its type here", rowHeader);
          } else if (selectedGroupOption === "properties.brand") {
            const groupData = data?.properties?.["brand"] || null;
            if (typeof groupData === "object" && groupData !== null) {
              rowHeader = Object.values(groupData).find(entry => entry.default)?.value || "";
            }else if(typeof groupData === "string"){
              rowHeader = groupData;
            } else if(selectedGroupOption === "meta_data.created_at") {
              rowHeader = data?.meta_data?.created_at ?? null
            } else if(selectedGroupOption === "meta_data.updated_at") {
              rowHeader = data?.meta_data?.updated_at ?? null
            } else {
              rowHeader = "";
            }
          } else {
            rowHeader = data?.properties?.[selectedGroupOption];
          }
          return <>{selectedGroupOption !== null && rowHeader}</>;
        }}
        groupRowsBy={selectedGroupOption || undefined}
      >
        { columnConfig.map((col) => (
              <Column key={col.columnKey} {...col} />
            ))}
      </DataTable>
      <span className="model-pagination-range-display">{rangeDisplay}  {t("overview:drafts")}</span>
      {/* {cloneDialog && selectedClone && (
        <CloneDialogAssetSeries
          cloneDialog={cloneDialog}
          setCloneDialog={setCloneDialog}
          activeTab={activeTab}
          selectedProduct={{ ...selectedClone }}
        />
      )} */}
      <DeleteDialog
        deleteDialog={deleteDialog}
        setDeleteDialog={setDeleteDialog}
        selectedValue={selectedDeleteName}
        handleDelete={handleDeleteModelObject}
        deleteItemName={selectedDeleteName}
      />
      {cloneDialog && selectedClone && (
        <CloneDialog
          cloneDialog={cloneDialog}
          setCloneDialog={setCloneDialog}
          selectedProduct={{ ...selectedClone }}
          isModelDraftClone={true}
        />
      )}
   </>
  )
}

export default DraftsTable;