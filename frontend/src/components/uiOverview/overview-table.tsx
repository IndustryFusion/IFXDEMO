import { ifricIdHeader, productNameHeader, productTypeHeader } from '@/utility/assetTable';
import { batchNumberHeader, brandOwnerHeader, certificateHeader, createdHeader } from '@/utility/overviewTable';
import moment from 'moment';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import React from 'react'

const OverviewTable = () => {
  const products:any = [];

  // const columnConfig = [
  //   {
  //     field: "id",
  //     header: ifricIdHeader(t),
  //     body: assetIdBodyTemplate,
  //     columnKey: "ifricId",
  //     sortable: true,
  //   },
  //   {
  //     columnKey: "productName",
  //     field: `product_name`,
  //     header: productNameHeader(t, toggleColor, isBlue),
  //     body: productNameBodyTemplate,
  //     sortable: true,
  //   },
  //   {
  //     columnKey: "type",
  //     field: "type",
  //     header: productTypeHeader(t),
  //     body: assetTypeBodyTemplate,
  //     sortable: true,
  //   },
  //   {
  //     columnKey: "brandOwner",
  //     field: `brand_owner`,
  //     header: brandOwnerHeader(t, toggleColor, isBlue),
  //     body: brandBodyTemplate,
  //     sortable: true,
  //     sortFunction: (e) => {
  //       e.data.sort((a, b) => {
  //         const aData = a.brand_owner;
  //         const bData = b.brand_owner;
    
  //         if (e.order === 1) {
  //           return aData.localeCompare(bData);
  //         } else {
  //           return bData.localeCompare(aData);
  //         }
  //       });
  //       return e.data;
  //     }
  //   },
  //   {
  //     columnKey: "batchNumber",
  //     field: `batch_number`,
  //     header: batchNumberHeader(t),
  //     body: batchNumberBodyTemplate,
  //     sortable: true,
  //   },
  //   {
  //     columnKey: "created",
  //     field: `created`,
  //     header: createdHeader(t),
  //     body: createdAtBodyTemplate,
  //     sortable: true,
  //     sortFunction: (e) => {
  //       const sortedData = [...e.data].sort((a, b) => {
  //         const aDate = moment(a.creation_date, "DD.MM.YYYY HH:mm:ss");
  //         const bDate = moment(b.creation_date, "DD.MM.YYYY HH:mm:ss");
    
  //         if (!aDate.isValid() || !bDate.isValid()) {
  //           return 0; 
  //         }

  //         if (e.order === 1) {
  //           return aDate - bDate; 
  //         } else {
  //           return bDate - aDate; 
  //         }
  //       });
  //       return sortedData;
  //     }
  //   },
  //   {
  //     columnKey: "Certificate",
  //     field: `certificate`,
  //     header: certificateHeader(t),
  //     body: certificateBodyTemplate,
  //     sortable: true,
  //     sortFunction: (e) => {
  //       e.data.sort((a, b) => {
  //         const aValid = a.asset_cert_valid; 
  //         const bValid = b.asset_cert_valid;
    
  //         if (e.order === 1) { 
  //           return aValid === bValid ? 0 : aValid ? 1 : -1;
  //         } else { 
  //           return aValid === bValid ? 0 : aValid ? -1 : 1;
  //         }
  //       });
  //       return e.data;
  //     }
  //   },
  //   {
  //     columnKey: "actions",
  //     body: actionItemsTemplate,
  //   },
  // ];

  return (
    <div style={{padding:"32px 24px"}}>
      <DataTable value={products} emptyMessage="No products found">
      <Column field="productName" header="Product Name" />
      <Column field="productType" header="Product Type" />
      <Column field="brand" header="Brand" />
      <Column field="ifricId" header="IFRIC-ID" />
      <Column field="batch" header="Batch" />
      <Column field="created" header="Created" />
      <Column field="certificate" header="Certificate" />
    </DataTable>  
    </div>
  )
}

export default OverviewTable