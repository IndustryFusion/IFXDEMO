import React, { useState, useRef, useEffect } from 'react';
import { Card } from 'primereact/card';
import { Paginator, PaginatorPageChangeEvent } from 'primereact/paginator';
import { Toast } from 'primereact/toast';
import "../../styles/ui-overview/asset-cards.css";
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/redux/store';
import { fetchAssetsRedux } from '@/redux/asset/assetsSlice';
import { getCompanyIfricId } from '../../utility/asset';
import { Button } from 'primereact/button';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

interface Asset {
  product_icon: string | null;
  id: string;
  product_name: string;
  asset_serial_number: string;
  type: string;
  creation_date: string;
  image?: string;
  asset_manufacturer_name: string;
  [key: string]: any; 
}

interface AccessGroup {
  update: boolean;
  create: boolean;
  delete: boolean;
}

interface AssetCardsProps {
  assetsData: Asset[];
  selectedRowsPerPage: string;
  t: (key: string) => string;
  accessgroupIndexDb: AccessGroup | null;
  selectedGroupOption: string | null;
  activeTab: string;
  selectedFilters: any;
  globalFilterValue: string;
}

const ExpandableIfricId: React.FC<{ id: string }> = ({ id }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const displayId = isExpanded ? id : id.slice(0, 17) + '...';

  return (
    <div className="expandable-ifric-id" onClick={() => setIsExpanded(!isExpanded)}>
      <span className="info-value">{displayId}</span>
      {id.length > 16 && (
        <i className={`pi pi-angle-down expand-icon p-clickable ${isExpanded ? 'expanded' : ''}`} />
      )}
    </div>
  );
};

const AssetCards: React.FC<AssetCardsProps> = ({
  assetsData,
  selectedRowsPerPage,
  t,
  accessgroupIndexDb,
  selectedGroupOption,
  activeTab,
  selectedFilters,
  globalFilterValue
}) => {
  const [currentPage, setCurrentPage] = useState<number>(0);
  const toast = useRef<Toast>(null);
  const [filteredAssets, setFilteredAssets] = useState<Asset[]>(assetsData);
  const[expandId, setExpandID] = useState(false);
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    setFilteredAssets(assetsData);
    setCurrentPage(0); // Reset to first page when data changes
  }, [assetsData, selectedFilters, globalFilterValue]);

  useEffect(() => {
    // Ensure current page is valid when rows per page changes
    const maxPage = Math.max(0, Math.ceil(filteredAssets.length / parseInt(selectedRowsPerPage)) - 1);
    setCurrentPage(prevPage => Math.min(prevPage, maxPage));
  }, [selectedRowsPerPage, filteredAssets.length]);

  const createTwin = async (assetIds: string[]) => {
    try {
      const companyIfricId = await getCompanyIfricId();
      const response = await axios.post(
        `${BACKEND_API_URL}/asset/create-asset-pdt/${companyIfricId}`,
        assetIds, 
        {
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/ld+json'
          },
        }
      );
      console.log("assetIds", assetIds);
      console.log("response", response);
      if (response.status === 201 || response.status === 204) {
        showToast('success', 'Success', 'Twins created successfully');
        dispatch(fetchAssetsRedux());
        return response.data;
      } else {
        showToast('warn', 'Warning', 'Unexpected response status: ' + response.status);
        return null;
      }
    } catch (error) {
      console.error('Error creating twins:', error);
      showToast('error', 'Error', 'Failed to create twins');
      throw error;
    }
  };

  const handleCreateTwin = (assetId: string) => {
    createTwin([assetId]);
  };

  const showToast = (
    severity: "success" | "info" | "warn" | "error",
    summary: string,
    detail: string
  ) => {
    toast.current?.show({
      severity,
      summary,
      detail,
      life: 5000,
    });
  };

  const renderAssetImage = (asset: Asset) => {
    if (asset.product_icon && asset.product_icon !== "NULL") {
      return (
        <div className="asset-image-container">
          <img
            alt={asset.product_name}
            src={asset.product_icon}
            className="asset-image"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
              (e.currentTarget.parentNode as HTMLElement).classList.add('asset-image-placeholder');
              (e.currentTarget.parentNode as HTMLElement).textContent = asset.product_name.charAt(0).toUpperCase();
            }}
          />
        </div>
      );
    }
    return (
      <div className="asset-image-container asset-image-placeholder">
        <span>{asset.product_name.charAt(0).toUpperCase()}</span>
      </div>
    );
  };

  const formatProductName = (name: string): string => {
    const words = name.split(' ');
    return words.map(word => (word.length > 8 ? `${word.slice(0, 8)}...` : word)).join(' ');
  };

  const formatType = (type: string): string => {
    const cleanedType = type.replace('https://industry-fusion.org/base/v0.1/', '');
    return cleanedType.split(/(?=[A-Z])/).map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  };

  const header = (asset: Asset) => (
    <div className="flex justify-content-between align-items-center pt-3 card-header">
      <div className="flex align-items-center">
        {renderAssetImage(asset)}
        <div className="ml-3">
          <h3 className="product-name m-0" style={{ wordBreak: 'break-word' }}>
            {formatProductName(asset.product_name)}
          </h3>
          <p className="serial-number">{formatProductName(asset.asset_serial_number)}</p>
        </div>
      </div>
      <Button
        className="flex align-items-center create-data-twin"
        onClick={() => handleCreateTwin(asset.id)}
        style={{ cursor: 'pointer' }} tooltip={t("overview:createDataTwin")}
        tooltipOptions={{ position: "bottom", event: "both" }}
      >
        <img
          src="/ui-overview-cards/create-data-twin-icon.svg"
          alt="Create Data Twin Icon"
          className="mr-2"
        />
        <span></span>
      </Button>
    </div>
  );

  const groupAssets = (assets: Asset[]): Record<string, Asset[]> => {
    if (!selectedGroupOption) return { '': assets };

    return assets.reduce((groups, asset) => {
      let key;
      if (selectedGroupOption === 'type') {
        key = formatType(asset[selectedGroupOption] as string) || 'Unknown';
      } else {
        key = asset[selectedGroupOption] as string || 'Unknown';
      }
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(asset);
      return groups;
    }, {} as Record<string, Asset[]>);
  };

  const renderAssetCards = () => {
    const rowsPerPage = parseInt(selectedRowsPerPage);
    const startIndex = currentPage * rowsPerPage;
    const endIndex = Math.min(startIndex + rowsPerPage, filteredAssets.length);
    const paginatedAssets = filteredAssets.slice(startIndex, endIndex);

    return paginatedAssets.map((asset, index) => (
      <div key={asset.id || index} className="asset_card_wrapper">
        <Card header={() => header(asset)} className="asset-card">
          <div className="flex flex-column">
            <div className="asset_card_content_grid">
              <div className="asset_card_info">
              <div className="info-label" style={{whiteSpace: "nowrap"}}>{t("overview:ifricId")}:</div>
              <ExpandableIfricId id={asset.id} />
              {/* <div onClick={()=> setExpandID(!expandId)} className={`info-value ifric_id_custom_wrap ${expandId ? "id_expanded" : ''}`}>{asset.id}</div> */}
              </div>
              <div className="asset_card_info">
              <div className="info-label">Manufacturer</div>
              <div className="info-value">Microstep Gmbh</div>
              </div>
              <div className="asset_card_info">
              <div className="info-label">{t("overview:assetCategory")}:</div>
              <div className="info-value">{formatType(asset.type)}</div>
              </div>
              <div className="asset_card_info">
              <div className="info-label">{t("overview:creationDate")}:</div>
              <div className="info-value">{asset.creation_date}</div>
              </div>
              </div>
              {/* <div className="flex align-items-center mb-3 asset-info">
              <img src="/ui-overview-cards/ifric-serial-number-icon.svg" alt="IFRIC Serial Number Icon" className="mr-2" />
              <span className="info-label" style={{whiteSpace: "nowrap"}}>{t("overview:ifricId")}:</span>
              <ExpandableIfricId id={asset.id} />
            </div>
            <div className="flex align-items-center mb-3 asset-info">
              <img src="/ui-overview-cards/ifric-serial-number-icon.svg" alt="Asset Category Icon" className="mr-2" />
              <span className="info-label">{t("overview:assetCategory")}:</span>
              <span className="info-value">{formatType(asset.type)}</span>
            </div>
            <div className="flex align-items-center asset-info">
              <img src="/calendar_icon.svg" alt="Creation Date Icon" className="mr-2" width="16" height="16"/>
              <span className="info-label">{t("overview:creationDate")}:</span>
              <span className="info-value">{asset.creation_date}</span>
            </div> */}
          </div>
        </Card>
      </div>
    ));
  };

  const handlePageChange = (event: PaginatorPageChangeEvent) => {
    const newPage = event.first / parseInt(selectedRowsPerPage);
    const maxPage = Math.max(0, Math.ceil(filteredAssets.length / parseInt(selectedRowsPerPage)) - 1);
    setCurrentPage(Math.min(newPage, maxPage));
  };

  return (
    <div className="card-container">
      <Toast ref={toast} />
      {Object.entries(groupAssets(filteredAssets)).map(([groupName, assets]) => (
        assets.length > 0 && (
          <div key={groupName} className="mb-4">
            <h2 className="group-header">{groupName}</h2>
            <div className="asset_card_grid">
              {renderAssetCards()}
            </div>
          </div>
        )
      ))}
      <Paginator
        first={currentPage * parseInt(selectedRowsPerPage)}
        rows={parseInt(selectedRowsPerPage)}
        totalRecords={filteredAssets.length}
        onPageChange={handlePageChange}
        className="mt-4"
      />
    </div>
  );
};

export default AssetCards;