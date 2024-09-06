import React, { useState, useRef } from 'react';
import { Card } from 'primereact/card';
import { Paginator, PaginatorPageChangeEvent } from 'primereact/paginator';
import { ContextMenu } from 'primereact/contextmenu';
import { Toast } from 'primereact/toast';
import "../../styles/ui-overview/asset-cards.css"
import axios from 'axios';
import { showToast } from '@/utility/toast';

interface Asset {
    product_icon: string | null;
    id: string;
    product_name: string;
    asset_serial_number: string;
    type: string;
    creation_date: string;
    image?: string;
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
}

const AssetCards: React.FC<AssetCardsProps> = ({ 
    assetsData, 
    selectedRowsPerPage, 
    t, 

    accessgroupIndexDb 
}) => {
    const [currentPage, setCurrentPage] = useState<number>(0);
    const [filter, setFilter] = useState<string>('');
    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
    const cm = useRef<ContextMenu>(null);
    const toast = useRef<Toast>(null);

    const filteredAssets = assetsData.filter(asset => 
    asset.product_name.toLowerCase().includes(filter.toLowerCase()) ||
    asset.id.toLowerCase().includes(filter.toLowerCase()) ||
    asset.type.toLowerCase().includes(filter.toLowerCase())
    );

    const onPageChange = (event: PaginatorPageChangeEvent) => {
    setCurrentPage(event.first);
    };

    const transformAssetCategory = (category: string): string => {
        const prefix = "https://industry-fusion.org/base/v0.1/";
        if (category.startsWith(prefix)) {
            const trimmed = category.slice(prefix.length);
            return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
        }
        return category;
    };

    const renderAssetImage = (asset: Asset) => {
        if (asset.product_icon && asset.product_icon !== "NULL") {
            return (
            <img 
                alt={asset.product_name} 
                src={asset.product_icon}
                className="asset-image mr-3"
                onError={(e: React.SyntheticEvent<HTMLImageElement, Event>) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
                const placeholder = e.currentTarget.nextElementSibling as HTMLElement;
                if (placeholder) placeholder.style.display = 'flex';
                }}
            />
            );
        }
        return (
            <div className="asset-image-placeholder mr-3">
            {asset.product_name.charAt(0).toUpperCase()}
            </div>
        );
    };

    const formatProductName = (name: string): string => {
        const words = name.split(' ');
        return words.map(word => {
        if (word.length > 8) {
            const chunks = word.match(/.{1,12}/g) || [];
            return chunks.join('\u200B'); 
        }
        return word;
        }).join(' ');
    };

    const createTwin = async (assetId: string) => {
    // try {
    //   const response = await axios.patch(
    //     `http://85.215.171.58:9090/ngsi-ld/v1/entities/${assetId}`,
    //     {
    //       id: "urn:ifric:ifx-eur-nld-ast-4809d547-c9e1-53a2-8f00-8fa64e8a8d00",
    //       type: "https://industry-fusion.org/base/v0.1/airFilter"
    //     }
    //   );
      
    //   if (response.status === 200 || response.status === 204) {
 
    //   } else {
      
    //   }
    // } catch (error) {
    //   console.error('Error creating twin:', error);
    
    // }
  };

    const header = (asset: Asset) => (
        <div className="flex justify-content-between align-items-center p-3 card-header">
            <div className="flex align-items-center">
                {renderAssetImage(asset)}
                <div className="asset-image-placeholder mr-3" style={{ display: 'none' }}>
                {asset.product_name.charAt(0).toUpperCase()}
                </div>
                <div>
                    <h3 className="product-name m-0" style={{ wordBreak: 'break-word' }}>
                        {formatProductName(asset.product_name)}
                    </h3>
                    <p className="serial-number m-0">{formatProductName(asset.asset_serial_number)}</p>
                </div>
            </div>
           <div 
                className="flex align-items-center create-data-twin"
                onClick={() => createTwin(asset.id)}
                style={{ cursor: 'pointer' }}
            >
                <img 
                src="/ui-overview-cards/create-data-twin-icon.svg"
                alt="Create Data Twin Icon" 
                className="mr-2"
                />
                <span>{t("overview:createDataTwin")}</span>
            </div>
        </div>
    );

    return (
        <div className="card-container">
            <Toast ref={toast} />
            <div className="grid">
            {filteredAssets.slice(currentPage, currentPage + parseInt(selectedRowsPerPage)).map((asset, index) => (
                <div key={index} className="col-12 md:col-6 lg:col-4 p-2">
                <Card 
                    header={() => header(asset)}
                    className="asset-card"
                    onContextMenu={(e) => {
                    e.preventDefault();
                    setSelectedAsset(asset);
                    cm.current?.show(e);
                    }}
                >
                    <div className="flex flex-column">
                    <div className="flex align-items-center mb-3 asset-info">
                        <img src="/ui-overview-cards/ifric-serial-number-icon.svg" alt="IFRIC Serial Number Icon" className="mr-2" />
                        <span className="info-label">{t("overview:ifricSerialNumber")}:</span>
                        <span className="info-value">{asset.id}</span>
                    </div>
                    <div className="flex align-items-center mb-3 asset-info">
                        <img src="/ui-overview-cards/ifric-serial-number-icon.svg" alt="Asset Category Icon" className="mr-2" />
                        <span className="info-label">{t("overview:assetCategory")}:</span>
                        <span className="info-value">{transformAssetCategory(asset.type)}</span>
                    </div>
                    <div className="flex align-items-center asset-info">
                        <img src="/ui-overview-cards/creation-date-icon.svg" alt="Creation Date Icon" className="mr-2" />
                        <span className="info-label">{t("overview:creationDate")}:</span>
                        <span className="info-value">{asset.creation_date}</span>
                    </div>
                    </div>
                </Card>
                </div>
            ))}
            </div>

            <Paginator 
            first={currentPage} 
            rows={parseInt(selectedRowsPerPage)}
            totalRecords={filteredAssets.length} 
            onPageChange={onPageChange}
            className="mt-4"
            />
        </div>
    );
};

export default AssetCards;