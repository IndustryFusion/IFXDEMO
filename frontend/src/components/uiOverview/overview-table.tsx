import { ifricIdHeader, productNameHeader, productTypeHeader } from '@/utility/assetTable';
import { assetTypeBodyTemplate, batchNumberBodyTemplate, batchNumberHeader, brandBodyTemplate, brandOwnerHeader, certificateBodyTemplate, certificateHeader, createdAtBodyTemplate, createdHeader, productNameBodyTemplate } from '@/utility/overviewTable';
import moment from 'moment';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import React, { useEffect, useState } from 'react';
import "@/styles/asset-overview.css"
import "@/styles/ui-overview/overview-table.css"
import { ContextMenu } from 'primereact/contextmenu';
import axios from 'axios';
import { createAssetPdt, getCompanyIfricId } from '@/utility/asset';
import { fetchAssetsRedux } from '@/redux/asset/assetsSlice';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import { showToast } from '@/utility/toast';

const OverviewTable:React.FC<any> = ({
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
  qrCodeTemplate,
  toggleColor,
  isBlue,
  assetIdBodyTemplate,
  assetsData,
  activeTab,
  actionItemsTemplate,
  toast,
  onPage
}) => {

  const [rangeDisplay, setRangeDisplay] = useState('');
  const [showContextMenu, setShowContextMenu] = useState(true);
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const startRow = currentPage * selectedRowsPerPage + 1;
    const endRow =  selectedRowsPerPage *(currentPage + 1 );
    setRangeDisplay(`${startRow}-${endRow}`);
}, [currentPage, selectedRowsPerPage, assetsData]);


  const createTwin = async (assetIds: string[]) => {
    try {
      const companyIfricId = await getCompanyIfricId();
      const response = await createAssetPdt(companyIfricId, assetIds);
      if (response?.status === 201 || response?.status === 204) {
        showToast(toast,'success', 'Success', 'Twins created successfully');
        dispatch(fetchAssetsRedux());
        return response.data;
      } else {
        showToast(toast,'warn', 'Warning', 'Unexpected response status: ' + response?.status);
        return null;
      }
    } catch (error) {
      console.error('Error creating twins:', error);
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast,"error", "Error", error.response.data.message );
      } else {
        showToast(toast,"error", "Error", "Error creating twins");
      }
    }
  };

  const handleCreateTwin = (assetId: string) => {
    createTwin([assetId]);
  };
 
  const columnConfig = [
    {
      columnKey: "productName",
      field: `product_name`,
      header: productNameHeader(t, toggleColor, isBlue),
      body: productNameBodyTemplate,
      sortable: true,
    },
    {
      columnKey: "type",
      field: "type",
      header: productTypeHeader(t),
      body: assetTypeBodyTemplate,
      sortable: true,
    },
    {
      columnKey: "brandOwner",
      field: `brand_owner`,
      header: brandOwnerHeader(t, toggleColor, isBlue),
      body: brandBodyTemplate,
      sortable: true,
      sortFunction: (e) => {
        e.data.sort((a, b) => {
          const aData = a.brand_owner;
          const bData = b.brand_owner;
    
          if (e.order === 1) {
            return aData.localeCompare(bData);
          } else {
            return bData.localeCompare(aData);
          }
        });
        return e.data;
      }
    },
    {
      field: "id",
      header: ifricIdHeader(t),
      body: assetIdBodyTemplate,
      columnKey: "ifricId",
      sortable: true,
    },
    {
      columnKey: "batchNumber",
      field: `batch_number`,
      header: batchNumberHeader(t),
      body: batchNumberBodyTemplate,
      sortable: true,
    },
    {
      columnKey: "created",
      field: `created`,
      header: createdHeader(t),
      body: createdAtBodyTemplate,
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
      body: certificateBodyTemplate,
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
      body: qrCodeTemplate,
      columnKey: "qrCode",
    },
    {
      columnKey: "actions",
      body: actionItemsTemplate,
    },
   
  ];

  const menuModel =[
    {
      label: t("overview:create_pdt"),
      icon: <img
      src="/ui-overview-cards/create-data-twin-icon.svg"
      alt="Create Data Twin Icon"
      className="mr-2"
    />,
    command:()=> handleCreateTwin(selectedProduct && selectedProduct?.id)
    }
  ]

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
        emptyMessage="No Asset Available"
        value={[...assetsData].reverse()} // Use the fetched assets as the data source
        first={currentPage * Number(selectedRowsPerPage)}
        paginator
        reorderableColumns={enableReordering}
        selectionMode="checkbox" 
        rows={Number(selectedRowsPerPage)}
        onPage={onPage}     
        className="custom-row-padding asset-dynamic-table"
        tableStyle={{
          width: "100%",
          overflow: "auto",  
          padding:"0 32px"

        }}
        scrollable
        scrollHeight={`calc(100vh - 10px)`}
        onRowDoubleClick={(e) => handleDoubleClick(e.data as Asset)}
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
          let rowHeader;
          if (selectedGroupOption === "type") {
            rowHeader = data[selectedGroupOption]?.split("/").pop();
          } else if (
            activeTab === "Assets" &&
            selectedGroupOption === "asset_manufacturer_name"
          ) {
            rowHeader = data[selectedGroupOption];
          } else {
            rowHeader = data?.properties?.[selectedGroupOption];
          }
          return <>{selectedGroupOption !== null && rowHeader}</>;
        }}
        groupRowsBy={selectedGroupOption}
      >
        {activeTab === "Assets"
          ? columnConfig.map((col) => <Column key={col.columnKey} {...col} />)
          : columnConfig.map((col) => (
              <Column key={col.columnKey} {...col} />
            ))}
      </DataTable>
      <span className="pagination-range-display">{rangeDisplay}  Product Models</span>
   </>
  )
}

export default OverviewTable