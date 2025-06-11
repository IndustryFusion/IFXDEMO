import React from 'react';
import { Tooltip } from 'primereact/tooltip';
import { Tag } from 'primereact/tag';
import '@/styles/pdt-form/product-model-section.css';
import { BiImage } from 'react-icons/bi';

interface Props {
  imageUrl?: string;
  modelType?: string;
  productName?: string;
  brandOwner?: string;
  isComplete?: boolean;
  onChange?: () => void;
}

const ProductModelSection: React.FC<Props> = ({
  imageUrl,
  modelType,
  productName,
  brandOwner,
  isComplete = false,
  onChange,
}) => {
  return (
    <div className="pm-card-wrapper">
      <div className="pm-header">
        <span className="pm-title">Product Model</span>
        <Tag
          value={isComplete ? 'Complete' : 'Incomplete'}

          className={`pm-status ${isComplete ? 'pm-status--complete' : 'pm-status--incomplete'}`}
        />
      </div>


      <div className="pm-sub">
        <span>Selected Product Model</span>
        <span className='global-required-asterisk'>*</span>
        <img src='/button_icons/information-circle-blue.svg' className='ml-2'></img>
        <Tooltip target="#pm-info" content="Choose the model that represents this asset." />
      </div>

      <div className="pm-inner-card">

        {imageUrl ? (
            <img src={imageUrl} alt={productName} className="pm-img" />
          ) : (
            <div className="pm-img pm-img-fallback auto_certify_null_image ">
              <BiImage className="pm-img-icon" />
            </div>
        )}


        <div className="pm-details">
          {modelType && <span className="pm-type">{modelType}</span>}
          {productName && <span className="pm-name">{productName}</span>}
          {brandOwner && <span className="pm-brand">{brandOwner}</span>}
        </div>

        {onChange && (
          <button type="button" className="pm-change" onClick={onChange}>
            Change Product Model
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductModelSection;
