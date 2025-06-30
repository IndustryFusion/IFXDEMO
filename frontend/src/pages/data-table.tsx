import React, { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Menu } from "primereact/menu";
import moment from "moment";

import {
  productNameHeader,
  productTypeHeader,
  brandHeader,
  createdHeader,
  brandBodyTemplate,
  assetTypeBodyTemplate,
  createdAtBodyTemplate,
} from "@/utility/model-table";

import "@/styles/dashboardpage.css";
import { fetchAllAssetSeries } from "@/utility/asset-series";
import PaginatorDropdown from "@/components/assetOverview/paginator-dropdown";

interface DatatableProps {
  toggleColor: () => void;
  isBlue: boolean;
}

const Datatable: React.FC<DatatableProps> = ({ toggleColor, isBlue }) => {
  const { t } = useTranslation();
  const [productData, setProductData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);

  const menuRefs = useRef<{ [key: string]: React.RefObject<Menu> }>({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await fetchAllAssetSeries();
        setProductData(data || []);
      } catch (err) {
        console.error("Error fetching data", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const onPageChange = (e: any) => {
    setFirst(e.first);
    setRows(e.rows);
  };

  const getMenuItems = (rowData: any) => [
    {
      label: "View",
      icon: "pi pi-eye",
      command: () => console.log("View", rowData),
    },
    {
      label: "Edit",
      icon: "pi pi-pencil",
      command: () => console.log("Edit", rowData),
    },
    {
      label: "Delete",
      icon: "pi pi-trash",
      command: () => console.log("Delete", rowData),
    },
  ];

  const columnConfig = [
    {
      columnKey: "productName",
      field: "product_name",
      header: productNameHeader(t, toggleColor, isBlue),
      body: (rowData: any) => (
        <div className="flex align-items-center gap-2">
          <img src="/product-img.svg" alt="Product" className="product-thumbnail" />
          <span style={{ fontWeight: 700 }}>{rowData?.product_name || "-"}</span>
        </div>
      ),
      sortable: true,
      headerStyle: { width: "22rem" },
    },
    {
      columnKey: "type",
      field: "type",
      header: productTypeHeader(t),
      body: assetTypeBodyTemplate,
      sortable: true,
      headerStyle: { width: "16rem" },
    },
    {
      columnKey: "brand",
      field: "brand",
      header: brandHeader(t, toggleColor, isBlue),
      body: brandBodyTemplate,
      sortable: true,
      headerStyle: { width: "14rem" },
    },
    {
      columnKey: "created",
      field: "created",
      header: createdHeader(t),
      body: createdAtBodyTemplate,
      sortable: true,
      sortFunction: (e: any) => {
        const sortedData = [...e.data].sort((a, b) => {
          const aDate = moment(a.creation_date, "DD.MM.YYYY HH:mm:ss");
          const bDate = moment(b.creation_date, "DD.MM.YYYY HH:mm:ss");

          if (!aDate.isValid() || !bDate.isValid()) return 0;

          return e.order === 1
            ? aDate.valueOf() - bDate.valueOf()
            : bDate.valueOf() - aDate.valueOf();
        });
        return sortedData;
      },
      headerStyle: { width: "14rem" },
    },
    {
      columnKey: "actions",
      field: "",
      header: "",
      body: (rowData: any) => {
        const key = rowData?.id || rowData?.product_name || Math.random().toString();
        if (!menuRefs.current[key]) {
          menuRefs.current[key] = React.createRef();
        }

        return (
          <div className="table-action-menu">
            <img
              src="/context-menu.svg"
              alt="Actions"
              style={{ cursor: "pointer" }}
              onClick={(e) => menuRefs.current[key].current?.toggle(e)}
            />
            <Menu model={getMenuItems(rowData)} popup ref={menuRefs.current[key]} />
          </div>
        );
      },
      headerStyle: { width: "6rem", textAlign: "center" as const },
      bodyStyle: { textAlign: "center" as const },
    },
  ];

  if (loading || productData.length === 0) return null;

  return (
    <div className="dashboard-recent-products mt-5">
      <div className="flex justify-content-between align-items-center mb-3">
        <h3 className="dashboard-section-title">Recently added Product Models</h3>
        <a href="#" className="dashboard-link">
          View all Process Data Twin <span><img src="/arrow-left-01.svg" /></span>
        </a>
      </div>

      <DataTable
        value={productData}
        paginator
        first={first}
        rows={rows}
        onPage={onPageChange}
        rowsPerPageOptions={[10, 20, 40]}
        scrollable
        scrollHeight="400px"
        responsiveLayout="scroll"
        className="p-datatable-sm dashboard-product-table"
        paginatorTemplate={{
          layout:
            "CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown",
          CurrentPageReport: (options) => (
            <span className="custom-page-report">
              {`${options.first + 1} - ${Math.min(
                options.first + options.rows,
                productData.length
              )} Product Models`}
            </span>
          ),
          RowsPerPageDropdown: (options) => (
            <div className="flex align-items-center gap-2 custom-paginator-dropdown-ts">
              <span className="paginator-right-title">Display</span>
              <PaginatorDropdown
                selectedRowsPerPage={options.value}
                onRowsPerPageChange={options.onChange}
              />
            </div>
          ),
        }}
      >
        {columnConfig.map((col) => (
          <Column key={col.columnKey} {...col} />
        ))}
      </DataTable>
    </div>
  );
};

export default Datatable;
