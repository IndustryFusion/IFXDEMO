import React, { useState } from "react";
import { useTranslation } from "next-i18next";
import "../../styles/asset-overview/expandable-asset-serial-dialog.css"
interface ExpandableSerialNumbersProps {
  products: any[];
  initialDisplayLimit?: number;
  activeTab?: string
}

const ExpandableSerialNumbers: React.FC<ExpandableSerialNumbersProps> = ({ 
  products, 
  initialDisplayLimit = 5 ,
  activeTab
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { t } = useTranslation(["overview"]);
  
  if (!products || products.length === 0) return null;
  
  const hasMoreItems = products.length > initialDisplayLimit;
  const displayedProducts = isExpanded 
    ? products 
    : products.slice(0, initialDisplayLimit);
  
  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };
  
  return (
    <div className="serial-numbers-container">
      { (activeTab === "Assets" || activeTab === "Archive") ? 
        <div className="serial-numbers-title">{t("overview:product_serial_numbers")}:</div>
        :
        (activeTab === "Draft") ?
        <div className="serial-numbers-title">{t("overview:productNames")}:</div>
        :
        (activeTab === "Active" ) ?
        <div className="serial-numbers-title">{t("overview:productNames")}:</div>
        :
        <div className="serial-numbers-title">{t("overview:batch_numbers")}:</div>
      }
      
      <div className="serial-numbers-list">
        {
          (activeTab === "Assets" || activeTab === "Archive") ? 
          (displayedProducts.map((product, index) => (
            <div key={index} className="serial-number-item">
              <span>
                {product.asset_serial_number || 
                (product.properties && product.properties.asset_serial_number) ||
                `${t("overview:product")} ${index + 1}`}
              </span>
            </div>
          )))
          : activeTab === "Active" ? (
            displayedProducts.map((product, index) => (
              <div key={index} className="serial-number-item">
                <span>
                  {product.product_name ||
                    product.modelObject?.product_name ||
                    `${t("overview:product")} ${index + 1}`}
                </span>
              </div>
            ))
          ) : 
          (displayedProducts.map((product, index) => (
            <div key={index} className="serial-number-item">
              <span>
                {product.batch_number || 
                (product.properties && product.properties.batch_number) ||
                `${t("overview:batch")} ${index + 1}`}
              </span>
            </div>
          )))
        }
        
        {hasMoreItems && !isExpanded && (
          <div 
            className="serial-number-more"
            onClick={toggleExpand}
            style={{ cursor: 'pointer' }}
          >
            +{products.length - initialDisplayLimit} {t("overview:more")}
          </div>
        )}
      </div>
      
      {isExpanded && (
        <div className="collapse-button-container">
          <button 
            className="cancel-btn p-button p-component"
            onClick={toggleExpand}
          > 
            {t("overview:hide")}
            <img src="/render-form/form_panel_icon.svg" alt="Collapse" className="custom-expand-icon rotate-180 ml-2 -mt-1"></img>
          </button>
        </div>
      )}
    </div>
  );
};

export default ExpandableSerialNumbers;