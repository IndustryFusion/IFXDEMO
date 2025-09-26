import { createdAtBodyTemplate, assetIdBodyTemplate,draftAssetTypeBodyTemplate, draftBatchNumberBodyTemplate, draftBrandBodyTemplate, draftProductNameTemplate, getTranslationValue, serialNumberBodyTemplate, serialNumberHeader, getProductName, typeBodyTemplatePdtDraft } from '@/utility/product-drafts';
import {
    assetTypeBodyTemplate,
    ifricIdHeader,
    productNameBodyTemplate,
    productNameHeader,
    productTypeHeader,
    batchNumberBodyTemplate,
    batchNumberHeader,
    createdHeader,
    brandHeader,
    brandBodyTemplate,
    certificateHeader,
    certificateBodyTemplate,
    draftProductNameHeader,
    typeHeader,
    typeBodyTemplate
  } from "@/utility/products-table";
import moment from 'moment';
import { useRouter } from 'next/router';
import React, { useEffect, useRef, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from "primereact/column";
import { ContextMenu } from 'primereact/contextmenu';
import { AssetDraft } from '@/interfaces/assetTypes';
import { getCompanyIfricId } from "@/utility/asset";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import DeleteDialog from "@/components/assetOverview/delete-dialog";
import axios, { AxiosError } from "axios";
import { deleteAssetDraftByName, deleteSelectedAssetDrafts } from '../../utility/product-drafts';
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState, store } from "@/redux/store";
import { fetchDrafts, updateAssetDraft } from "@/redux/draft/assetDraftByCompanyIfricId";
import { Tooltip } from "primereact/tooltip";
import { createRoot } from "react-dom/client";
import CloneDialog from "@/components/assetOverview/clone-dialog";
import Image from 'next/image';
import { checkboxContainer } from "@/utility/products-table";
import { customAccessTemplate } from "@/utility/restriction";
import { skuBodyTemplate1, skuHeader } from '@/utility/model-table';
import { Skeleton } from 'primereact/skeleton';

const DraftsTable: React.FC<any> = (
    {
        currentPage,
        selectedRowsPerPage,
        enableDraftReordering,
        handleSelect,
        setSelectedProduct,
        selectedProduct,
        t,
        selectedGroupOption,
        toggleColor,
        isBlue,
        draftData,
        activeTab,
        onPage,
        accessgroupIndexDb,
        paginatorDropdown,
        draftsDataLength,
        fetchDraftAssets,
        loading
    }
) => {
    const [rangeDisplay, setRangeDisplay] = useState('');
    const router = useRouter();
    const cm = useRef<any>(null);
    const [deleteDialog, setDeleteDialog] = useState(false);
    const [deleteAllDialog, setDeleteAllDialog] = useState(false);
    const [selectedDeleteName, setSelectedDeleteName] = useState("");
    const toast = useRef<Toast>(null);
    const { drafts } = useSelector((state: RootState) => state.assetDrafts);
    const dispatch = useDispatch<AppDispatch>();
    const [cloneDialog, setCloneDialog] = useState(false);
    const [selectedClone, setSelectedClone] = useState<AssetDraft | null>(null);
    const [selectedDraftAssets, setSelectedDraftAssets] = useState<AssetDraft[]>([]);
    const [selectedDeleteId, setSelectedDeleteId] = useState("");
    const [showSelectedAssetDraft, setShowSelectedAssetDraft] = useState(false);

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

    const handleClick = (event: React.MouseEvent, rowData: AssetDraft) => {
      event.preventDefault();
      setSelectedProduct(rowData);
      if (cm.current) {
        cm.current.show(event);
      }
    };
  
    const actionItemsTemplate = (rowData: AssetDraft) => {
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

    const draftAssetsColumnConfig = [
        {
          selectionMode: "multiple" as "multiple",
          headerStyle: { width: "3rem" },
          columnKey: "assetSelectCheckBox",
          body: loading ? rowSkeleton() : undefined
        },
        {
          columnKey: "productName",
          field: "properties.product_name",
          header: draftProductNameHeader(t, toggleColor, isBlue),
          body: loading ? rowSkeleton() : draftProductNameTemplate,
          sortFunction: (e) => {
            const sortedData = [...e.data].sort((a, b) => {
              const aName = String(getProductName(a?.properties?.product_name) || "").toLowerCase();
              const bName = String(getProductName(b?.properties?.product_name) || "").toLowerCase();
        
              return e.order === 1 ? aName.localeCompare(bName) : bName.localeCompare(aName);
            });
        
            return sortedData;
          },
          sortable:true,
        },
        {
          columnKey: "type",
          field: "type",
          header: productTypeHeader(t),
          body: loading ? rowSkeleton() : draftAssetTypeBodyTemplate,
          sortable: true,
        },
        {
          columnKey: "isPDT",
          field: "isPDT",
          header: typeHeader,
          body: loading ? rowSkeleton() : typeBodyTemplatePdtDraft,
          sortable: true,
        },
        {
          columnKey: "brand",
          field: `brand`,
          header: brandHeader(t, toggleColor, isBlue),
          body: loading ? rowSkeleton() : draftBrandBodyTemplate,
          sortable: true,
          sortFunction: (e) => {
            e.data.sort((a, b) => {
              const aData = a.properties["brand"] || null;
              const bData = b.properties["brand"] || null;
              
              if (aData === null && bData === null) return 0; 
              if (aData === null) return e.order === 1 ? 1 : -1; 
              if (bData === null) return e.order === 1 ? -1 : 1; 

              return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
            });
            return e.data;
          }
        },
        // {
        //   columnKey: "batchNumber",
        //   field: `batch_number`,
        //   header: batchNumberHeader(t),
        //   body: draftBatchNumberBodyTemplate,
        //   sortable: true,
        //   sortFunction: (e) => {
        //     const sortedData = [...e.data].sort((a, b) => {
        //       const aData = String(a?.properties?.batch_number || "").toLowerCase();
        //       const bData = String(b?.properties?.batch_number || "").toLowerCase();
        //       return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
        //     });
        //     return sortedData;
        //   }
        // },
        // {
        //   columnKey: "serialNumber",
        //   field: `serial_number`,
        //   header: serialNumberHeader(t),
        //   body: serialNumberBodyTemplate,
        //   sortable: true,
        //   sortFunction: (e) => {
        //     const sortedData = [...e.data].sort((a, b) => {
        //       const aData = String(a?.properties?.asset_serial_number || "").toLowerCase();
        //       const bData = String(b?.properties?.asset_serial_number || "").toLowerCase();
        //       return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
        //     });
        //     return sortedData;
        //   }
        // },
        {
          columnKey: "sku",
          field: "sku",
          header: skuHeader(),
          body: loading ? rowSkeleton() : skuBodyTemplate1,
          headerStyle: { width: "8rem" }, 
        },
        {
          columnKey: "created",
          field: `created`,
          header: "Created",
          body: loading ? rowSkeleton() : createdAtBodyTemplate,
          sortable: false,
          sortFunction: (e) => {
            const sortedData = [...e.data].sort((a, b) => {
              const aDate = moment(a.created_at, moment.ISO_8601, true);
              const bDate = moment(b.created_at, moment.ISO_8601, true);
        
              if (!aDate.isValid() || !bDate.isValid()) {
                return 0; 
              }
        
              return e.order === 1 ? aDate.valueOf() - bDate.valueOf() : bDate.valueOf() - aDate.valueOf();
            });
        
            return sortedData;
          }
        },
        {
          columnKey: "actions",
          body: loading ? rowSkeleton() : actionItemsTemplate,
        } 
      ];


    const menuModel = [
      {
        label: t('overview:menu_item_3'),
        icon: <img src="/menu-model/edit-icon.svg" alt="Edit"  />,
        command: () => {
          if (selectedProduct && selectedProduct.draft_name) {
            const encodedDraftName = encodeURIComponent(selectedProduct.draft_name);
            router.push(`/asset/edit/urn:ifric:ifx?draft_name=${encodedDraftName}&draft=true`);
          } else {
            showToast(toast, "error", "Error", "No draft selected for editing");
          }
        },
        template: customAccessTemplate(t("overview:menu_item_3"),
        <img src="/menu-model/edit-icon.svg" alt="Edit" />,
        accessgroupIndexDb?.access_group?.update
        ),
        disabled: !accessgroupIndexDb?.access_group?.update,
      },
      {
        label: t('overview:menu_item_4'),
        icon: <img src="/menu-model/copy-icon.svg" alt="Copy" width={16} height={16} />,
        command: () => {
          if (selectedProduct) {
            setSelectedClone(selectedProduct);
            setCloneDialog(true);
          }
        },
        template: customAccessTemplate(t("overview:menu_item_4"),
        <img src="/menu-model/copy-icon.svg" alt="Copy" width={16} height={16} />,
        accessgroupIndexDb?.access_group?.create
        ),
        disabled: !accessgroupIndexDb?.access_group?.create,
      },
      {
        label: t('overview:menu_item_6'),
        icon: <img src="/menu-model/delete-icon.svg" alt="Copy" width={16} height={16} />,
        command: () => {
          if(selectedProduct) {
            setDeleteDialog(true);
            setSelectedDeleteName(selectedProduct?.draft_name);
          }
        },
        template: customAccessTemplate(t("overview:menu_item_6"),
        <img src="/menu-model/delete-icon.svg" alt="Copy" width={16} height={16} />,
        accessgroupIndexDb?.access_group?.delete
        ),
        disabled: !accessgroupIndexDb?.access_group?.delete,
      },
      {
        label: t('overview:menu_item_5'),
        icon: <i className="pi pi-eye" />,
        command: () => {
          const encodedProductName = selectedProduct ? encodeURIComponent(selectedProduct?.draft_name) : "";
          router.push({ pathname: `/asset/view/${encodedProductName}`, query: { type: "draft" } })
        },
        template: customAccessTemplate(t("overview:menu_item_5"),
        <i className="pi pi-eye" />,
        accessgroupIndexDb?.access_group?.read
        ),
        disabled: !accessgroupIndexDb?.access_group?.read
      },
    ];
      
    const handleDeleteAssetDraft = async () => {
      try {
        const companyIfricId = await getCompanyIfricId();
        const response = await deleteAssetDraftByName(companyIfricId, selectedDeleteName);
        if (response?.data.acknowledged) {
          if(drafts.length) {
            // update redux data after deletion
            const updatedData = drafts.filter((value: AssetDraft) => value.draft_name !== selectedDeleteName);
            dispatch(updateAssetDraft(updatedData));
          } else {
            dispatch(fetchDrafts({ toast }));
          }
          
          showToast(
            toast,
            "success",
            "Deleted success",
            "Model Object deleted successfully"
          );
        }
      } catch (error: any) {
        if (axios.isAxiosError(error) && error.response) {
          showToast(toast, "error", "Error", error.response.data.message );
        } else {
          showToast(toast, "error", "Error", "Failed to delete asset");
        }
      }
    };

    const handleDeleteAllAssetDrafts = async () => {
      try {
        const response = await deleteSelectedAssetDrafts(selectedDraftAssets);
        if (response && response.data.acknowledged) {
          // update redux after deleting selected assets
          await fetchDraftAssets();
          
          showToast(toast, "success", "Deleted success", "Selected Asset Drafts deleted successfully");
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
    }, [currentPage, selectedRowsPerPage, draftData]);

    useEffect(()=>{
      const handleEsc = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          setSelectedDraftAssets([]);
          setShowSelectedAssetDraft(false);     
        } 
      };
      window.addEventListener("keydown", handleEsc);
    
      return () => {
        window.removeEventListener("keydown", handleEsc);
      };
    },[draftData])

    const emptyMessage = () => {
      return (
        <div className="products_empty_state_wrapper">
          <div>
            <div className="flex gap-2 align-items-center">
              <Image src="/products_empty_icon.svg" width={24} height={24} alt='No products icon' />
              {t("overview:no_product_drafts")}
            </div>
            {draftsDataLength !== 0 && (
              <p style={{ fontSize: '16px', fontWeight: '400', color: '#95989A', marginTop: '-12px' }}>{t("overview:adjust_filter")}</p>
            )}
          </div>
        </div>
      )
    }

   const  handleRowClick =(rowData: { data?: { draft_name?: string } })=>{
    if(loading) return;
    const encodedDraftName = rowData ? encodeURIComponent(rowData?.data?.draft_name ?? "") : "";
    router.push(`/asset/edit/urn:ifric:ifx?draft_name=${encodedDraftName}&draft=true`);
  }

    return (
        <>   
          <Toast ref={toast} />
          <ContextMenu
          className='global_context_menu'
            model={menuModel}
            ref={cm}
            onHide={() => setSelectedProduct(null)}
          />
          {checkboxContainer(
            t,
            selectedDraftAssets,
            showSelectedAssetDraft,
            setSelectedDraftAssets,
            draftData,
            setDeleteDialog,
            setDeleteAllDialog,
            setSelectedDeleteId,
            setSelectedDeleteName,
            setCloneDialog,
            setSelectedClone,
            undefined,
            activeTab,
            router
          )}
          <DataTable
            emptyMessage={emptyMessage}
            value={loading ? Array.from({ length: 10 }, (_, i) => ({ id: i })) : draftData} // Use the fetched assets as the data source
            first={currentPage * Number(selectedRowsPerPage)}
            paginator
            paginatorClassName="product_table_pagination"
            reorderableColumns={enableDraftReordering}
            selectionMode="checkbox" 
            rows={Number(selectedRowsPerPage)} 
            onPage={onPage}    
            className="custom-row-padding asset-dynamic-table"
            tableStyle={{
              width: "100%",
              overflow: "auto",  
            }}
            scrollable
            scrollHeight={`calc(100vh - 10px)`}
            onRowClick={(rowData)=>handleRowClick(rowData)}
            selection={selectedDraftAssets}
            onSelectionChange={(e) => {
              if (Array.isArray(e.value)) {
                setSelectedDraftAssets(e.value);
                setShowSelectedAssetDraft(true);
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
              } else if ( selectedGroupOption === "brand") {
                const groupData = data?.properties?.[selectedGroupOption];
                if (typeof groupData === "object" && groupData !== null) {
                  rowHeader = Object.values(groupData).find(entry => entry.default)?.value || "";
                } else {
                  rowHeader = groupData;
                }
              } else if(selectedGroupOption === "meta_data.created_at") {
                rowHeader = data?.meta_data?.created_at ?? null
              } else if(selectedGroupOption === "meta_data.updated_at") {
                rowHeader = data?.meta_data?.updated_at ?? null
              } else {
                rowHeader = data?.properties?.[selectedGroupOption];
              }
              return <>{selectedGroupOption !== null && rowHeader}</>;
            }}
            groupRowsBy={selectedGroupOption || undefined}
          >
            { draftAssetsColumnConfig.map((col) => <Column key={col.columnKey} {...col} />)
              }
          </DataTable>
          <span className="pagination-range-display">{rangeDisplay}  {t("overview:drafts")} </span>
          {deleteDialog &&
          <DeleteDialog
          deleteDialog={deleteDialog}
          setDeleteDialog={setDeleteDialog}
          selectedValue={selectedDeleteName}
          handleDelete={handleDeleteAssetDraft}
          deleteItemName={selectedDeleteName}
          />
          }
          {deleteAllDialog && (
            <DeleteDialog
              deleteDialog={deleteAllDialog}
              setDeleteDialog={setDeleteAllDialog}
              selectedValue={""}
              handleDelete={handleDeleteAllAssetDrafts}
              deleteItemName={t("overview:all_drafts")}
              selectedProducts={selectedDraftAssets}
              isBulkDelete={true}
              activeTab={activeTab}
            />
          )}
          {cloneDialog && selectedClone && (
            <CloneDialog
              cloneDialog={cloneDialog}
              setCloneDialog={setCloneDialog}
              selectedProduct={{ ...selectedClone }}
              isAssetDraftClone={true}
            />
          )}
        </>
      );
}

export default DraftsTable;