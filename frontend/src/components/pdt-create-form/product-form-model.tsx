import React, { useState } from 'react';
import { Tooltip } from 'primereact/tooltip';
import { Tag } from 'primereact/tag';
import '@/styles/pdt-form/product-model-section.css';
import { BiImage } from 'react-icons/bi';
import { useRouter } from 'next/router';    
import { Panel } from 'primereact/panel';
import Image from 'next/image';
import ViewRenderCard from '../render-field/view-render-card';
interface Props {
  imageUrl?: string;
  modelType?: string;
  productName?: string;
  brandOwner?: string;
  isComplete?: boolean;
  formData?: any;
  templateProperties?: any;
}

const ProductModelSection: React.FC<Props> = ({
  imageUrl,
  modelType,
  productName,
  brandOwner,
  isComplete = false,
  formData,
  templateProperties,
  ...shared
}) => {

  const router = useRouter(); 
  const [isOpen, setIsOpen]  = useState<boolean>(false);
  
  
  const goToEditPage = () => {
    if (!productName) return;                   
    router.push(`/model-object/edit/${productName}?type=model-edit`);
  };

  const selectedModelHeader = () => {
    return (
      <div className="onboarding_panel_header" onClick={() => setIsOpen(!isOpen)}>
        <div className='model_details'>
        {imageUrl ? (
            <img src={imageUrl} alt={productName} className="pm-img" />
          ) : (
            <div className="pm-img pm-img-fallback auto_certify_null_image">
              <BiImage className="pm-img-icon" />
            </div>
        )}
        <div className="pm-details">
          {modelType && <span className="pm-type">{modelType}</span>}
          {productName && <span className="pm-name">{productName}</span>}
          {brandOwner && <span className="pm-brand">{brandOwner}</span>}
        </div>
        </div>
        <div className={`panel_close_icon ${isOpen ? "panel_icon" : ""}`}>
          <Image src="/dashboard-images/caret_down.svg" width={10} height={7} alt="down arrow"></Image>
        </div>
      </div>
    )
  }
  console.log("formData", formData)
  console.log("schema", templateProperties)
  const renderCardSection = (title: string, keys: string[]) => {

    const filteredKeys = keys.filter((key) => {
      const property = templateProperties[key];
      return !(
        property?.type === "object" &&
        property?.contentMediaType?.startsWith("image/") &&
        (key === "product_image" || key === "product_icon")
      );
    });

    return filteredKeys.length > 0 ? (
      <ViewRenderCard
      title={title}
      keys={filteredKeys}
      formData={formData}
      schema={templateProperties} {...shared}
      />
    ) : null;
  };
  const iffKeys = Object.keys(templateProperties).filter(
    (key) =>
      templateProperties[key].segment === "identification" &&
      !templateProperties[key].readOnly == true &&
      templateProperties[key].model == true && !templateProperties[key].isCustom
  );
  const modelDescriptionFields = Object.keys(templateProperties).filter(
    (key) =>
      templateProperties[key].segment === "model" &&
      templateProperties[key].model === true &&
      !templateProperties[key].readOnly && !templateProperties[key].isCustom
  );
  const manufacturerInformation = Object.keys(templateProperties).filter(
    (key) =>
      templateProperties[key].segment === "manufacturer" &&
      templateProperties[key].model === true &&
      !templateProperties[key].readOnly && !templateProperties[key].isCustom
  );
  console.log("manufacturerInformation", manufacturerInformation)
  return (
    <div className="pm-card-wrapper">
      <div className="pm-header">
        <span className="pm-title">Product Model</span>
        <Tag
          value={isComplete ? 'Complete' : 'Incomplete'}
          className={`pm-status ${isComplete ? 'pm-status--complete' : 'pm-status--incomplete'}`}
        />
      </div>


      {/* <div className="pm-sub">
        <span>Selected Product Model</span>
        <span className='global-required-asterisk'>*</span>
        <img src='/button_icons/information-circle-blue.svg' className='ml-2'></img>
        <Tooltip target="#pm-info" content="Choose the model that represents this asset." />
      </div> */}

      {/* <div className="pm-inner-card">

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


          <button type="button" className="pm-change"  onClick={() => {   
             goToEditPage();
          }}>
            Edit  Product Model
          </button>
 
      </div> */}
      <Panel headerTemplate={selectedModelHeader()} toggleable className="dashboard_content_panel_card toggleable" collapsed={!isOpen} onToggle={(e) => setIsOpen(!e.value)}>
        {renderCardSection("Basic Information", iffKeys)}
        {renderCardSection("Model Description", modelDescriptionFields)}
        {renderCardSection("Manufacturer Information", manufacturerInformation)}
      </Panel>
    </div>
  );
};

export default ProductModelSection;
