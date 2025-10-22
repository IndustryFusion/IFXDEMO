import React, { useEffect, useState, useRef, useCallback } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ContextMenu } from "primereact/contextmenu";
import { Toast } from "primereact/toast";
import { useRouter } from "next/router";
import "@/styles/asset-overview/model-table.css";
import moment from "moment";

import {
  productTypeHeader,
  brandHeader,
  brandBodyTemplate,
  assetTypeBodyTemplate,
  productNameBodyTemplate,
  ProductsHeader,
  productsBodyTemplate,
  skuHeader,
  skuBodyTemplate,
  pdtFlagBodyTemplate,
  created,
} from "@/utility/model-table";

import "@/styles/dashboardpage.css";
import { fetchAllAssetSeries } from "@/utility/asset-series";
import PaginatorDropdown from "@/components/assetOverview/paginator-dropdown";
import { IoEyeOutline } from "react-icons/io5";
import { customAccessTemplate } from "@/utility/restriction";
import { getAccessGroup } from "@/utility/indexed-db";
import { showToast } from "@/utility/toast";

import CloneDialog from "@/components/assetOverview/clone-dialog";
import DeleteDialog from "@/components/assetOverview/delete-dialog";
import { archiveModelObject } from "@/utility/asset";
import { fetchAssetSeriesAsync, selectAssetSeries } from "@/redux/asset-series/assetSeriesSlice";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";
import axios from "axios";
import { useTranslation } from "next-i18next";
const Datatable: React.FC<{ toggleColor: () => void; isBlue: boolean }> = ({
  toggleColor,
  isBlue,
}) => {
  const router = useRouter();

  const toast = useRef<Toast>(null);
  const cm = useRef<ContextMenu | null>(null);

  const [accessgroup, setAccessgroup] = useState<any>(null);
  const [rangeDisplay, setRangeDisplay] = useState("");
  const [productData, setProductData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [first, setFirst] = useState(0);
  const ROW_OPTS = [10, 20, 40] as const;
  const [rows, setRows] = useState<number>(() => {
    if (typeof window === "undefined") return 10;
    const saved = Number(window.localStorage.getItem("modelPaginationValue"));
    return ROW_OPTS.includes(saved as any) ? saved : 10;  
  })
  const seriesData = useSelector(selectAssetSeries);
  const isAssetSeriesPresent = useSelector((state: RootState) => state.assetSeries.isDataPresent);
  const dispatch = useDispatch<AppDispatch>();
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
    const [modelPagination, setModelPagination] = useState({
    currentPage: 0,
    selectedRowsPerPage: "10",
  });  



  const { t } = useTranslation("asset");
  const [cloneDialog, setCloneDialog] = useState(false);
  const [selectedClone, setSelectedClone] = useState<any | null>(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
    useEffect(() => {
      try {
        if (accessgroup?.company_ifric_id && seriesData.length === 0 && isAssetSeriesPresent) {
          dispatch(fetchAssetSeriesAsync());
        }
      } catch(error: any) {
        if (axios.isAxiosError(error) && error.response) {
          showToast("error", "Error", error.response.data.message,1000 );
        } else {
          showToast("error", "Error", error.message || "Failed to fetch templates",1000 );
        }
      }
    }, [accessgroup, dispatch, seriesData]);
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
   
      const cutoffMs = moment().subtract(7, "days").startOf("day").valueOf();

      const lastWeekOnly = (seriesData || []).filter((item: any) => {
        const createdRaw = item?.modelObject?.meta_data?.created_at ?? null;
        if (!createdRaw) return false;
        const m = moment(createdRaw, ["YYYY-MM-DD", moment.ISO_8601], true);
        return m.isValid() && m.valueOf() >= cutoffMs;
      });

      const withRowKey = lastWeekOnly.map((it: any, idx: number) => ({
        ...it,
        _rowKey:
          it?._id ||
          it?.modelObject?._id ||
          `${it?.modelObject?.product_name || it?.product_name || "row"}-${idx}`,
      }));
      setProductData(withRowKey);
      setSelectedRows([]);
      setSelectedProduct(null);
    } catch (err) {
      console.error("Error fetching data", err);
    } finally {
      setLoading(false);
    }
  }, [seriesData]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedModelPaginatorValue = window.localStorage.getItem("modelPaginationValue");
    if (storedModelPaginatorValue) {
      setModelPagination((prev) => ({
        ...prev,
        selectedRowsPerPage: storedModelPaginatorValue
      }));
    }
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape" ) {
        setSelectedRows([]);
        } 
    };
    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);
  useEffect(() => {
    (async () => {
      const ag = await getAccessGroup();
      setAccessgroup(ag as any);
      await loadData();
    })();
  }, [loadData]);

  useEffect(() => {
    if (!productData.length) {
      setRangeDisplay("0-0");
      return;
    }
    const start = first + 1;
    const end = Math.min(first + rows, productData.length);
    setRangeDisplay(`${start}-${end}`);
  }, [first, rows, productData.length]);

  const onPageChange = (e: any) => {
    if (e.rows !== rows) setFirst(0);
    else setFirst(e.first);
    setRows(e.rows);
  };

  const actionsBody = (rowData: any) => (
    <button
      type="button"
      className="table-action-menu"
      onClick={(e) => {
        setSelectedProduct(rowData);
        cm.current?.show(e.nativeEvent as any);
      }}
      style={{ background: "transparent", border: 0, cursor: "pointer" }}
      aria-label="Actions"
    >
      <img src="/context-menu.svg" alt="Actions" />
    </button>
  );

  const encodedName =
    selectedProduct?.product_name
      ? encodeURIComponent(selectedProduct.product_name)
      : selectedProduct?.modelObject?.product_name
      ? encodeURIComponent(selectedProduct.modelObject.product_name)
      : "";

  const onClone = () => {
    if (!selectedProduct) return;
    if (!accessgroup?.access_group?.create) {
      showToast(toast, "error", "Access Denied", "You don't have permission to clone");
      return;
    }
   
    setSelectedClone(selectedProduct);
    setCloneDialog(true);
  };

  const onAskDelete = () => {
    if (!selectedProduct) return;
    if (!accessgroup?.access_group?.delete) {
      showToast(toast, "error", "Access Denied", "You don't have permission to delete");
      return;
    }
    setDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    try {
      const product_name =
        selectedProduct?.product_name ?? selectedProduct?.modelObject?.product_name;

      if (!product_name) {
        showToast(toast, "error", "Error", "Missing product name");
        return;
      }

      const response = await archiveModelObject(product_name);
      if (!response?.data) {
        showToast(toast, "error", "Error", "Failed to delete model object");
        return;
      }


      setProductData((prev) =>
        prev.filter(
          (item) =>
            (item?.product_name ?? item?.modelObject?.product_name) !== product_name
        )
      );

      setSelectedRows([]);
      setSelectedProduct(null);

      showToast(toast, "success", "Deleted", "Model Object deleted successfully");
    } catch (e) {
      showToast(toast, "error", "Error", "Failed to delete model object");
    } finally {
      setDeleteDialog(false);
    }
  };

  const menuModel = [
    {
      label: t("overview:menu_item_9"),
      icon: <img src="/menu-model/product-icon.svg" alt="Create PDT" />,
      command: () => {
        if (!selectedProduct) return;
        router.push({
          pathname: "/asset/create/create-pdt",
          query: {
            type: selectedProduct?.modelObject?.type,
            product_name:
              selectedProduct?.product_name ?? selectedProduct?.modelObject?.product_name,
          },
        });
      },
      template: customAccessTemplate(
        t("overview:menu_item_9"),
        <img src="/menu-model/product-icon.svg" alt="Create PDT" />,
        accessgroup?.access_group?.create
      ),
      disabled: !accessgroup?.access_group?.create || !selectedProduct?.modelObject?.isPDT,
    },
    {
      label: t("overview:menu_item_3"),
      icon: <img src="/menu-model/edit-icon.svg" alt="Edit" />,
      command: () => {
        if (!selectedProduct) return;
        router.push(`/model-object/edit/${encodedName}?type=model-edit`);
      },
      template: customAccessTemplate(
        t("overview:menu_item_3"),
        <img src="/menu-model/edit-icon.svg" alt="Edit" />,
        accessgroup?.access_group?.update
      ),
      disabled: !accessgroup?.access_group?.update || !selectedProduct?.modelObject?.isPDT,
    },
    {
      label: t("overview:menu_item_4"),
      icon: <img src="/menu-model/copy-icon.svg" alt="Clone" width={16} height={16} />,
      command: onClone,
      template: customAccessTemplate(
        t("overview:menu_item_4"),
        <img src="/menu-model/copy-icon.svg" alt="Clone" width={16} height={16} />,
        accessgroup?.access_group?.create
      ),
      disabled: !accessgroup?.access_group?.create || !selectedProduct?.modelObject?.isPDT,
    },
    {
      label: t("overview:menu_item_6"),
      icon: <img src="/menu-model/delete-icon.svg" alt="Delete" width={16} height={16} />,
      command: onAskDelete,
      template: customAccessTemplate(
        t("overview:menu_item_6"),
        <img src="/menu-model/delete-icon.svg" alt="Delete" width={16} height={16} />,
        accessgroup?.access_group?.delete
      ),
      disabled: !accessgroup?.access_group?.delete || !selectedProduct?.modelObject?.isPDT,
    },
    {
      label: t("overview:menu_item_5"),
      icon: <IoEyeOutline />,
      command: () => {
        if (!selectedProduct) return;
        router.push({
          pathname: "/model-object/product-model-view",
          query: { value: encodedName, type: "model" },
        });
      },
      template: customAccessTemplate(
        t("overview:menu_item_5"),
        <IoEyeOutline />,
        accessgroup?.access_group?.read
      ),
      disabled: !accessgroup?.access_group?.read,
    },
  ];

  if (loading || productData.length === 0) return null;

  return (
    <div className="dashboard-recent-products">
      <Toast ref={toast} />

      <div className="flex justify-content-between align-items-center mb-3">
        <h3 className="dashboard-section-title">{t("dashboard.recently_added_product_models")}</h3>
        <a href="/asset-series" className="dashboard-link">
          {t("dashboard.view_all_process_data_twin")} <span><img src="/arrow-left-01.svg" /></span>
        </a>
      </div>
      <ContextMenu model={menuModel} ref={cm} className="global_context_menu" />

      <DataTable
        value={productData}
        dataKey="_rowKey"
        selection={selectedRows}
        onSelectionChange={(e) => setSelectedRows(e.value)}
        contextMenuSelection={selectedProduct}
        onContextMenuSelectionChange={(e) => setSelectedProduct(e.value)}
        onContextMenu={(e) => cm.current?.show(e.originalEvent)}
        paginatorClassName="product_table_pagination1"
        paginator
        first={first}
        rows={rows}
        onPage={onPageChange}
        rowsPerPageOptions={[10, 20, 40]}
        scrollable
        scrollHeight="400px"
        responsiveLayout="scroll"
        className="custom-row-padding model-data-table"
        paginatorTemplate={{
          layout:
            "CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown",
         CurrentPageReport: (options) => {
            const total = productData.length;
            if (total === 0) {
              return <span className="custom-page-report">0 - 0 of 0 Product Models</span>;
            }
            const start = options.first; 
            const end = Math.min(options.first - 1 + options.rows, total); 
            return (
              <span className="custom-page-report">
                {`${start} - ${end} of ${total} Product Models`}
              </span>
            );
          },
          RowsPerPageDropdown: (options) => (
            <div className="flex align-items-center gap-2 custom-paginator-dropdown">
             <PaginatorDropdown
              selectedRowsPerPage={String(rows)}
              onRowsPerPageChange={(value) => {
                const n = Number(value);
                setRows(n);          
                setFirst(0);         
                localStorage.setItem("modelPaginationValue", String(n));
                setModelPagination((prev) => ({ ...prev, selectedRowsPerPage: String(n) }));
              }}
            />
            </div>
          ),
        }}
      >

        <Column selectionMode="multiple" headerStyle={{ width: "3rem" }} />
        <Column
          columnKey="productName"
          field="product_name"
          header={t("overview:product_model_name")}
          body={productNameBodyTemplate}
        />
        <Column
          columnKey="type"
          field="type"
          header={productTypeHeader(t)}
          body={assetTypeBodyTemplate}
        />
        <Column
          columnKey="pdtFlag"
          field="isPDT"
          header={t("overview:label_name")}
          body={pdtFlagBodyTemplate}
        />
        <Column
          columnKey="brand"
          field="brand"
          header={brandHeader(t, toggleColor, isBlue)}
          body={brandBodyTemplate}
          sortFunction={(e: any) => {
            const sorted = [...e.data].sort((a, b) => {
              const aData = a.modelObject?.properties["brand"] || null;
              const bData = b.modelObject?.properties["brand"] || null;
              if (aData === null && bData === null) return 0;
              if (aData === null) return e.order === 1 ? 1 : -1;
              if (bData === null) return e.order === 1 ? -1 : 1;
              return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
            });
            return sorted;
          }}
        />
        <Column
          columnKey="sku"
          field="sku"
          header={skuHeader()}
          body={skuBodyTemplate}
          sortFunction={(e: any) => {
            const sorted = [...e.data].sort((a, b) => {
              const aData = a.modelObject?.properties?.stock_keeping_unit || "";
              const bData = b.modelObject?.properties?.stock_keeping_unit || "";
              return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
            });
            return sorted;
          }}
        />
        <Column columnKey="created" field="created_date" header={t("overview:created_date")} body={created} />
        <Column
          columnKey="Products"
          field="products"
          header={ProductsHeader(t)}
          body={productsBodyTemplate}
          sortFunction={(e: any) => {
            const sorted = [...e.data].sort((a, b) => {
              const aData = a.total_assets ?? 0;
              const bData = b.total_assets ?? 0;
              return e.order === 1 ? aData - bData : bData - aData;
            });
            return sorted;
          }}
        />
        <Column columnKey="actions" body={actionsBody} />
      </DataTable>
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
        selectedValue={
          selectedProduct?.product_name ?? selectedProduct?.modelObject?.product_name
        }
        handleDelete={handleConfirmDelete}
        deleteItemName={
          selectedProduct?.product_name ?? selectedProduct?.modelObject?.product_name
        }
      />
    </div>
  );
};

export default Datatable;
