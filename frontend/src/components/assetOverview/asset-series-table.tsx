import { Asset } from "@/interfaces/assetTypes";
import {
  assetTypeBodyTemplate,
  batchNumberBodyTemplate,
  batchNumberHeader,
  ifricIdHeader,
  manufacturerDataTemplate,
  manufacturerHeader,
  modelManufacturerTemplate,
  modelProductImageTemplate,
  modelProductNameTemplate,
  modelProductTypeTemplate,
  modelTypeHeader,
  modelTypeTemplate,
  productNameBodyTemplate,
  productNameHeader,
  productTypeHeader,
  serialNumberBodyTemplate,
  serialNumberHeader,
  brandBodyTemplate,
  brandHeader,
  certificateBodyTemplate,
  certificateHeader,
  createdAtBodyTemplate,
  createdHeader,
  typeHeader,
  typeBodyTemplate,
  tagBodyTemplate
} from "@/utility/products-table";
import { Column } from "primereact/column";

import { DataTable } from "primereact/datatable";
import React, { useCallback, useEffect, useRef, useState } from "react";
import "../../styles/asset-series-details.css"; 
import LoadingScreen  from "@/components/loader/block-ui-loader"
import { useRouter } from 'next/navigation';
import { createRoot } from "react-dom/client";
import { groupIdBodyTemplate, groupIdHeader } from "@/utility/batch";
import { PdtHeader } from "@/utility/model-table";
import { Skeleton } from "primereact/skeleton";
import moment from "moment";

const AssetSeriesTable: React.FC<any> = ({
  currentPage,
  selectedRowsPerPage,
  enableReordering,
  cm,
  t,
  selectedGroupOption,
  toggleColor,
  isBlue,
  assetIdBodyTemplate,
  assetsData,
  actionItemsTemplate,
  assetStatusBodyTemplate,
  selectedProduct,
  setSelectedProduct,
  loading ,
  onPage, 
  paginatorDropdown,
  filterBatches
}) => {

  const [rangeDisplay, setRangeDisplay] = useState('');
  const router = useRouter();

  console.log("assetsData here is", assetsData);
  

  useEffect(() => {
    // Calculate the range of rows for the current page
    const startRow = currentPage * selectedRowsPerPage + 1;
    const endRow = Math.min(startRow + selectedRowsPerPage - 1, assetsData.length);
    setRangeDisplay(`${startRow}-${endRow}`);
  }, [currentPage, selectedRowsPerPage,assetsData]);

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
  }, [assetsData])

  const rowSkeleton = (width: string = "100%"): React.ReactNode => (
  <Skeleton width={width} height="1rem" borderRadius="10px" />
);
 
  const columnConfig = [
    {
        columnKey: "productName",
        field: `product_name`,
        header: productNameHeader(t, toggleColor, isBlue),
        body: loading ? rowSkeleton() : productNameBodyTemplate,
        sortable: true
    },
    {
        columnKey: "type",
        field: "type",
        header: productTypeHeader(t),
        body: loading ? rowSkeleton() : assetTypeBodyTemplate,
        sortable: true
    },
    {
      columnKey: "isPDT",
      field: "isPDT",
      header: typeHeader,
      body: loading ? rowSkeleton() : typeBodyTemplate,
      sortable: true,
    },
    {
      columnKey: "tag",
      field: "Tag",
      header: "Tag",
      body: loading ? rowSkeleton() : tagBodyTemplate,
      sortable: true,
    },
    {
      columnKey: "brand",
      field: `brand`,
      header: brandHeader(t, toggleColor, isBlue),
      body: loading ? rowSkeleton() : brandBodyTemplate,
      sortable: true,
      sortFunction: (e) => {
        return [...e.data].sort((a, b) => {
          const aData = a["brand"] || null;
          const bData = b["brand"] || null;
         
          if (aData === null && bData === null) return 0; 
          if (aData === null) return e.order === 1 ? 1 : -1; 
          if (bData === null) return e.order === 1 ? -1 : 1; 

          return e.order === 1 ? aData.localeCompare(bData) : bData.localeCompare(aData);
        });
      }
    },
    {
      field: "id",
      header: ifricIdHeader(t),
      body: loading ? rowSkeleton() : assetIdBodyTemplate,
      columnKey: "ifricId",
      sortable: true
    },
    // {
    //   columnKey: "batchNumber",
    //   field: `batch_number`,
    //   header: batchNumberHeader(t),
    //   body: batchNumberBodyTemplate,
    //   sortable: true
    // },
    {
      columnKey: "serialNumber",
      field: "asset_serial_number",
      header: serialNumberHeader(t),
      body: loading ? rowSkeleton() : serialNumberBodyTemplate,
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
    ...(filterBatches === "Batch with Serial Number" ?
     [ {
      columnKey: "serialNumber",
      field: "asset_serial_number",
      header: serialNumberHeader(t),
      body: loading ? rowSkeleton() : serialNumberBodyTemplate,
      sortable: true,
      sortFunction: (e) => {
        e.data.sort((a, b) => {
          const aData = a.asset_serial_number;
          const bData = b.asset_serial_number;
    
          if (e.order === 1) {
            return aData.localeCompare(bData);
          } else {
            return bData.localeCompare(aData);
          }
        });
        return e.data;
      }
    }] :[]),
    ...(filterBatches === "Batch with Group"
      ? [
          {
            columnKey: "groupId",
            field: "batch_group_id",
            header: groupIdHeader(t),
            body: loading ? rowSkeleton() : groupIdBodyTemplate,
            sortable: true,
          }
        ]
   : []),
   {
    columnKey: "created",
    field: `created`,
    header: createdHeader(t),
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
  {
    columnKey: "Certificate",
    field: `certificate`,
    header: certificateHeader(t),
    body: loading ? rowSkeleton() : (rowData: Asset) => certificateBodyTemplate(rowData, t, router),
    sortable: true,
    sortFunction: (e) => {
      e.data.sort((a, b) => {
        const aValid = a.asset_cert_valid; 
        const bValid = b.asset_cert_valid;
  
        if (e.order === 1) { 
          return aValid === bValid ? 0 : aValid ? 1 : -1;
        } else { 
          return aValid === bValid ? 0 : aValid ? -1 : 1;
        }
      });
      return e.data;
    }
  },
    {
      columnKey: "actions",
      body: loading ? rowSkeleton() : actionItemsTemplate,
    }

  ];

  const handleRowClick = (rowData: any) => {
    if(loading) return;
      const assetId = rowData?.data?.id ?? ""; 
      router.push({ pathname: `/asset/view/${assetId}`, query: { type: "product" } })
  };

  return (
    <div className=""> 
      {/* {loading ? (
          <LoadingScreen />
        ) : (
          <> */}
            <DataTable
              emptyMessage={t("overview:empty_message_products")}
              value={loading ? Array.from({ length: 10 }, (_, i) => ({ id: i })) : assetsData}
              first={currentPage * Number(selectedRowsPerPage)}
              paginator
              paginatorClassName="product_table_pagination"
              reorderableColumns={enableReordering}
              rows={Number(selectedRowsPerPage)}     
              className="custom-row-padding asset-dynamic-table"
              tableStyle={{
                width: "100%",
                overflow: "auto",  
              }}
              onPage={onPage}  
              onContextMenu={(e) => cm.current.show(e.originalEvent)}
              contextMenuSelection={selectedProduct}
              onContextMenuSelectionChange={(e) => setSelectedProduct(e.value)}
              scrollable
              scrollHeight={`calc(55vh - 10px)`}
              sortField="product_name"
              rowGroupMode={selectedGroupOption !== null ? "subheader" : undefined}
              rowGroupHeaderTemplate={(data) => {
                let rowHeader;
                if (selectedGroupOption === "type") {
                  rowHeader = data[selectedGroupOption]?.split("/").pop();
                } else if (selectedGroupOption === "asset_manufacturer_name") {
                  rowHeader = data[selectedGroupOption];
                } else {
                  rowHeader = data?.properties?.[selectedGroupOption];
                }
                return <>{selectedGroupOption !== null && rowHeader}</>;
              }}
              groupRowsBy={selectedGroupOption}
              onRowClick={(rowData)=> handleRowClick(rowData)}
            >
              {columnConfig.map((col) => <Column key={col.columnKey} {...col} />)}
            </DataTable>
            <span className="pagination-range-display">{rangeDisplay} {t("overview:second_header_text")}</span>
          {/* </>
        )} */}
    </div>
  );
};

export default AssetSeriesTable;
