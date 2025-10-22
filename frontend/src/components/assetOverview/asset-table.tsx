import { Asset } from "@/interfaces/assetTypes";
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
  serialNumberHeader,
  serialNumberBodyTemplate,
  typeHeader,
  typeBodyTemplate
} from "@/utility/products-table";
import { Column } from "primereact/column";

import { DataTable } from "primereact/datatable";
import React, { useCallback, useEffect, useRef, useState } from "react";
import moment from "moment";
import Image from "next/image";
import { createRoot } from "react-dom/client"; 
import { checkboxContainer, filterAssets } from "@/utility/products-table";
import { ContextMenu } from 'primereact/contextmenu';
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import { Tooltip } from "primereact/tooltip";
import DeleteDialog from "@/components/assetOverview/delete-dialog";
import { archiveAsset, archiveSelectedAssets } from "@/utility/asset-overview";
import CloneDialog from "@/components/assetOverview/clone-dialog";
import { AppDispatch, RootState, store } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";
import { updateAssetData } from "@/redux/asset/assetsSlice";
import { selectAssetSeries, updateAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
import axios from "axios";
import { useRouter } from 'next/router';
import { groupIdBodyTemplate, groupIdHeader } from "@/utility/batch";
import { customAccessTemplate } from "@/utility/restriction";
import { created1, flagBodyTemplate, FlagHeader, pdtFlagBodyTemplate, PdtHeader, productsBodyTemplate, productsBodyTemplate1, ProductsHeader, skuBodyTemplate, skuBodyTemplate1, skuHeader, tagBodyTemplate } from "@/utility/model-table";
import { Skeleton } from "primereact/skeleton";


const AssetTable: React.FC<any> = ({
  currentPage,
  selectedRowsPerPage,
  enableReordering,
  selectedAssets,
  setSelectedAssets,
  filterAssetsData,
  handleSelect,
  setSelectedProduct,
  selectedProduct,
  cm,
  t,
  selectedGroupOption,
  toggleColor,
  isBlue,
  assetIdBodyTemplate,
  assetsData,
  activeTab,
  onPage,
  showOverviewCards,
  filters,
  seriesDataLength,
  assetDataLength,
  paginatorDropdown,
  accessgroupIndexDb,
  setIsAssetLoading,
  filterBatches,
  isAssetLoading
}) => {

  const [rangeDisplay, setRangeDisplay] = useState('');
  const router = useRouter();
  const toast = useRef<Toast>(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteAllDialog, setDeleteAllDialog] = useState(false);
  const [selectedDeleteId, setSelectedDeleteId] = useState("");
  const [selectedDeleteName, setSelectedDeleteName] = useState("");
  const [assetserialnumber, setAssetSerialNumber] = useState("");
  const [cloneDialog, setCloneDialog] = useState(false);
  const [isAssetClone , setIsAssetClone] =useState<boolean>(false);
  const [selectedClone, setSelectedClone] = useState<Asset | null>(null);
  const dispatch = useDispatch<AppDispatch>();
  const seriesData = useSelector(selectAssetSeries);
  const assetData = useSelector((state: RootState) => state.assetsSlice.assets);
  const [showSelectedAsset, setShowSelectedAsset] = useState(false);

  

  const customTemplate = (label, icon) => {
    return (
      <>
        <div className='view_tooltip' data-pr-tooltip="Feature will be available in next release" data-pr-position="bottom">
          <a href="#" aria-hidden="true" className="p-menuitem-link p-disabled" data-pc-section="action">
            {icon}
            <span className="p-menuitem-text" data-pc-section="label">{label}</span>
          </a>
        </div>
        <Tooltip target='.view_tooltip' />
      </>
    );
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
    // {
    //   label: t("overview:menu_item_1"),
    //   icon: <img src="/menu-model/certificate-icon.svg" alt="Certificate" width={16} height={16} />,
    //   command: () => {
    //     if (selectedProduct?.id) {
    //       router.push({pathname: "/certificates",query: { asset_ifric_id: selectedProduct.id } });
    //     } else {
    //       showToast(
    //         toast,
    //         "error",
    //         "No Asset Selected",
    //         "Please select an asset first"
    //       );
    //     }
    //   },
    // },
    ...(!selectedProduct?.isPDT
    ? [{ 
        label: t("overview:menu_item_11"),
        icon: <img src="/menu-model/edit-icon.svg" alt="Certificate" width={16} height={16} />,
        command: () => {
          if (selectedProduct && selectedProduct.id) {
            router.push(`/asset/edit/${selectedProduct.id}?source=generate-pdt`);
          } else {
            showToast(toast, "error", "Error", "No product selected for editing");
          }
        },
      }]
    : []),
    // {
    //   label: t("overview:menu_item_2"),
    //   icon: <img src="/menu-model/print-icon.svg" alt="Print" width={16} height={16} />,
    //   command: () => { },
    //   disabled:true,
    //   template: customTemplate(t("overview:menu_item_2"),
    //   <img src="/menu-model/print-icon.svg" alt="Print" width={16} height={16} />),
    // },
    {
      label: t("overview:menu_item_3"),
      icon: <img src="/menu-model/edit-icon.svg" alt="Edit" />,
      command: () => {
        if (accessgroupIndexDb?.access_group?.update) {
          if (selectedProduct && selectedProduct.id) {
            router.push({pathname: `/asset/edit/${selectedProduct.id}`, query: { tag: selectedProduct?.tag }});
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
      template: customAccessTemplate(t("overview:menu_item_3"),
      <img src="/menu-model/edit-icon.svg" alt="Edit" />,
      accessgroupIndexDb?.access_group?.update
      ),
      disabled: !accessgroupIndexDb?.access_group?.update || !selectedProduct?.isPDT,
    },
    ...(!selectedProduct?.tag === "External"
    ? [{ 
        label: selectedProduct?.tag === "External" ? t("overview:menu_item_13") : t("overview:menu_item_4"),
        icon: <img src="/menu-model/copy-icon.svg" alt="Copy" width={16} height={16} />,
        command: () => {
          if (selectedProduct && accessgroupIndexDb?.access_group?.create) {
            setSelectedClone(selectedProduct);
            setIsAssetClone(true);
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
        disabled: !accessgroupIndexDb?.access_group?.create || !selectedProduct?.isPDT,
      }]
    : []),
    {
      label: t("overview:menu_item_5"),
      icon: <i className="pi pi-eye" />,
      command: () => {
        const assetId = selectedProduct?.id;
        router.push({ pathname: `/asset/view/${assetId}`, query: { type: "product" } })
      },
      template: customAccessTemplate(t("overview:menu_item_5"),
      <i className="pi pi-eye" />,
      accessgroupIndexDb?.access_group?.read
      ),
      disabled: !accessgroupIndexDb?.access_group?.read
    },
    {
      label: t("overview:menu_item_6"),
      icon: <img src="/menu-model/delete-icon.svg" alt="Copy" width={16} height={16} />,
      command: () => {
        if (accessgroupIndexDb?.access_group?.delete) {
          const selectedCount = selectedAssets.length;
          if (selectedProduct) {
            if (selectedCount > 1) {
              setDeleteAllDialog(true);
            } else {
              setDeleteDialog(true);
              setSelectedDeleteName(selectedProduct.product_name);
              setSelectedDeleteId(selectedProduct.id);
              setAssetSerialNumber(selectedProduct.asset_serial_number);
            }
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
      template: customAccessTemplate(t("overview:menu_item_6"),
      <img src="/menu-model/delete-icon.svg" alt="Copy" width={16} height={16} />,
      accessgroupIndexDb?.access_group?.delete
      ),
      disabled: !accessgroupIndexDb?.access_group?.delete || !selectedProduct?.isPDT,
    },
  ];

  const rowSkeleton = (width: string = "100%") => (
    <Skeleton width={width} height="1rem" borderRadius="10px" />
  );

  const columnConfig = [
    {
      selectionMode: "multiple",
      headerStyle: { width: "3rem" },
      columnKey: "assetSelectCheckBox",
      body: isAssetLoading ? rowSkeleton("1rem") : null
    },
    {
      columnKey: "productName",
      field: `product_name`,
      header: productNameHeader(t, toggleColor, isBlue),
      body: isAssetLoading ? rowSkeleton() : productNameBodyTemplate,
      sortable: false,

    },
    {
      columnKey: "type",
      field: "type",
      header: productTypeHeader(t),
      body: isAssetLoading ? rowSkeleton() : assetTypeBodyTemplate,
      sortable: false,

    },
    {
      columnKey: 'flags',
      header: FlagHeader,
      body: isAssetLoading ? rowSkeleton() : flagBodyTemplate,
      sortable: false
    },
    {
      columnKey: 'tag',
      header: t("overview:tag"),
      body: isAssetLoading ? rowSkeleton() : tagBodyTemplate,
      sortable: false
    },
    {
      columnKey: "brand",
      field: `brand`,
      header: brandHeader(t, toggleColor, isBlue),
      body: isAssetLoading ? rowSkeleton() : brandBodyTemplate,
  
      sortable: false,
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
      // {
      //     columnKey: "sku",
      //     field: "sku",
      //     header: skuHeader(),
      //     body: skuBodyTemplate1,
      //     headerStyle: { width: "8rem" }, 
          // sortable: true,
          // sortFunction: (e) => {
          //   const sortedData = [...e.data]; 
          //   sortedData.sort((a, b) => {
          //     const aData = a.modelObject?.properties?.stock_keeping_unit || "";
          //     const bData = b.modelObject?.properties?.stock_keeping_unit || "";
          //     return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
          //   });
          //   return sortedData;
          // }
        // },
    {
      field: "id",
      header: ifricIdHeader(t),
      body: isAssetLoading ? rowSkeleton() : assetIdBodyTemplate,
      columnKey: "ifricId",
      sortable: true
    },
    {
      columnKey: "serialNumber",
      field: "asset_serial_number",
      header: serialNumberHeader(t),
      body: isAssetLoading ? rowSkeleton() : serialNumberBodyTemplate,
      sortable: true,
      sortFunction: (e) => {
        return [...e.data].sort((a, b) => {
          const aData = a.asset_serial_number;
          const bData = b.asset_serial_number;

          if (e.order === 1) {
            return aData.localeCompare(bData);
          } else {
            return bData.localeCompare(aData);
          }
        });
      }
    },
        {
          columnKey: "created",
          field: "created",
          header: t("overview:created"),
          body: isAssetLoading ? rowSkeleton() : created1,
          // sortable: true,
        },
    {
      columnKey: "Certificate",
      field: "certificate",
      header: certificateHeader(t),
      body: isAssetLoading ? rowSkeleton() : (rowData: Asset) => certificateBodyTemplate(rowData, t, router),
      sortable: true,
      sortFunction: (e) => {
        return [...e.data].sort((a, b) => {
          const aValid = a.asset_cert_valid;
          const bValid = b.asset_cert_valid;

          if (e.order === 1) {
            return aValid === bValid ? 0 : aValid ? 1 : -1;
          } else {
            return aValid === bValid ? 0 : aValid ? -1 : 1;
          }
        });
      }
    },
          //  {
          //     columnKey: "Products",
          //     field: "products",
          //     header: ProductsHeader(t),
          //     body: productsBodyTemplate1,
          //     // sortable: true,
          //     sortFunction: (e) => {
          //       const sortedData = [...e.data];
            
          //       sortedData.sort((a, b) => {
          //         const aData = a.total_assets ?? 0; 
          //         const bData = b.total_assets ?? 0;
            
          //         return e.order === 1 ? aData - bData : bData - aData;
          //       });
            
          //       return sortedData;
          //     }
          //   },
             {
      columnKey: "actions",
      body: isAssetLoading ? rowSkeleton() : actionItemsTemplate,
    }
   
      ];

  const handleRowClick = (rowData: any) => {
    if(isAssetLoading) return;
    const id = rowData?.data?.id ?? ""; 
    router.push({ pathname: `/asset/view/${id}`, query: { type: "product" } })
  };

  const handleDeleteAsset = async (assetId: string) => {
    try {
      const response = await archiveAsset(assetId);
      if (response?.data) {
        setSelectedAssets([])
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
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to delete asset");
      }
    }
  };
  
  const handleDeleteAllAsset = async () => {
    try {
      const assetIds = selectedAssets.map((asset) => asset.id);
      const response = await archiveSelectedAssets(assetIds);
      if (response && response.data) {
        // update redux after deleting selected assets
        const updatedData = assetData.filter((value) => !selectedAssets.some((obj) => obj.id === value.id));
        dispatch(updateAssetData(updatedData));

        // update model product count in asset series redux after successfull deletion
        if (seriesData.length) {
          const updatedSeriesData = seriesData.map((value) => {
            // fetch deleted assets of same product name to reduc count
            const assets = selectedAssets.filter((obj) => obj.product_name === value.product_name);
            if (assets.length) {
              return {
                ...value,
                total_assets: Number(value.total_assets) - assets.length
              };
            }
            return value;
          });
          dispatch(updateAssetSeries(updatedSeriesData));
        }
        showToast(toast, "success", "Deleted success", "Selected Assets deleted successfully");
        setSelectedAssets([]);
        setShowSelectedAsset(false);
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
  }, [currentPage, selectedRowsPerPage, assetsData]);

  useEffect(()=>{
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedAssets([]);
        setShowSelectedAsset(false);   
      } 
    };
    window.addEventListener("keydown", handleEsc);
  
    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  },[assetsData])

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
            {assetDataLength === 0 && seriesDataLength === 0 ? (
              t("overview:empty_product_model")
            ) : assetDataLength === 0 && seriesDataLength !== 0 ? (
              t("overview:empty_message_products")
            ) : (
              t("overview:empty_message_products")
            )}
          </div>
          {assetDataLength === 0 && seriesDataLength === 0 ? (
            <div className="flex justify-center">
            <button className="global-button" onClick={() => router.push("/model-object/pdt-model")}>{t("overview:create_model")}</button>
          </div>
          ) : assetDataLength === 0 && seriesDataLength !== 0 ? (
            <div className="flex justify-center gap-2">
              <button className="global-button" onClick={() => router.push("/asset/create/create-pdt")}>{t("overview:menu_item_9")}</button>
              <button className="global-button" onClick={() => router.push("/asset/create/create-batch-assets")}>{t("overview:menu_item_10")}</button>
            </div>
          ) : (
            <p style={{ fontSize: '16px', fontWeight: '400', color: '#95989A', marginTop: '-12px' }}>{t("overview:adjust_filter")}</p>
          )}
        </div>
      </div>
    )
  }
  
  return (
    <>   
      <ContextMenu
        model={menuModel}
        ref={cm}
        className='global_context_menu'
        onHide={() => setSelectedProduct(null)}
      />
      {checkboxContainer(
        t,
        selectedAssets,
        showSelectedAsset,
        setSelectedAssets,
        filterAssetsData,
        setDeleteDialog,
        setDeleteAllDialog,
        setSelectedDeleteId,
        setSelectedDeleteName,
        setCloneDialog,
        setSelectedClone,
        activeTab,
        router,
        setIsAssetClone
      )}
      <DataTable
        emptyMessage={emptyMessage}
        value={isAssetLoading ? Array.from({ length: 5 }, (_, i) => ({ id: i })) : assetsData} // Use the fetched assets as the data source
        first={currentPage * Number(selectedRowsPerPage)}
        paginator
        paginatorClassName="product_table_pagination"
        reorderableColumns={enableReordering}
        selectionMode="checkbox" 
        rows={Number(selectedRowsPerPage)} 
        onPage={onPage}    
        className={`custom-row-padding asset-dynamic-table asset-table ${
          showOverviewCards ? "show-overview" : "hide-overview"
        }`}
        tableStyle={{
          width: "100%" 
        }}
        scrollable
        // scrollHeight={`calc(100% - 60px)`}
        onRowClick={(rowData)=>handleRowClick(rowData)}
        selection={selectedAssets}
        onSelectionChange={(e) => {
          if (Array.isArray(e.value)) {
             setSelectedAssets(e.value);
            setShowSelectedAsset(true);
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
          } else if (selectedGroupOption === "brand") {
            rowHeader = data[selectedGroupOption];
          } else if(selectedGroupOption === "meta_data.created_at") {
            rowHeader = data?.meta_data?.created_at ?? null
          } else if(selectedGroupOption === "meta_data.updated_at") {
            rowHeader = data?.meta_data?.updated_at ?? null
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
        {activeTab === "Assets"
          &&  columnConfig.map((col) => <Column key={col.columnKey} {...col} />)
          }
      </DataTable>
      <span className="pagination-range-display">{rangeDisplay} {t("overview:second_header_text")} </span>
      {deleteDialog && (
        <DeleteDialog
          deleteDialog={deleteDialog}
          setDeleteDialog={setDeleteDialog}
          selectedValue={
            activeTab == "Assets" || activeTab == "Archive" ? selectedDeleteId : selectedDeleteName
          }
          handleDelete={handleDeleteAsset}
          deleteItemName={assetserialnumber}
          activeTab={activeTab}
        />
      )}
      {deleteAllDialog && (
        <DeleteDialog
          deleteDialog={deleteAllDialog}
          setDeleteDialog={setDeleteAllDialog}
          selectedValue={""}
          handleDelete={handleDeleteAllAsset}
          deleteItemName={t("overview:all_assets")}
          selectedProducts={selectedAssets}
          isBulkDelete={true}
          activeTab={activeTab}
        />
      )}
      {cloneDialog && selectedClone && (
        <CloneDialog
            cloneDialog={cloneDialog}
            setCloneDialog={setCloneDialog}
            selectedProduct={{ ...selectedClone }}
            setTableLoading={setIsAssetLoading}
            isAssetClone={isAssetClone}
          />
      )}
    </>
  );
};

export default AssetTable;
