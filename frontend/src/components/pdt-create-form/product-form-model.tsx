import React, { useMemo, useState } from 'react';
import { Tooltip } from 'primereact/tooltip';
import { Tag } from 'primereact/tag';
import '@/styles/pdt-form/product-model-section.css';
import { BiImage } from 'react-icons/bi';
import { useRouter } from 'next/router';    
import { Panel } from 'primereact/panel';
import Image from 'next/image';
import ViewRenderCard from '../render-field/view-render-card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { useTranslation } from "next-i18next";
import { formatProductType } from '@/utility/pdt-form/utils';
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
  const { tag } = router.query;
  const [isOpen, setIsOpen]  = useState<boolean>(false);
  const segregatedFieldKeys: string[] = []; 
  const props = templateProperties || {};
  const allKeys = Object.keys(props);
  const protoRaw = formData['asset_communication_protocol'];
  const protoArray = Array.isArray(protoRaw) ? protoRaw : protoRaw ? [protoRaw] : [];
  const { t } = useTranslation(['asset','overview']);
  
  
  const goToEditPage = () => {
    if (!productName) return;                   
    router.push(`/model-object/edit/${productName}?type=model-edit`);
  };

  const selectedModelHeader = () => {
    return (
      <div className="onboarding_panel_header">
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
        <div className="flex flex-column gap-2 justify-content-between align-items-end" style={{alignSelf: 'stretch'}}>
        {(tag && tag !== "External") && 
          <button className="global-button is-link" onClick={() => goToEditPage()}> 
          <Image src="/button_icons/change_icon.svg" width={16} height={16} alt="down arrow" style={{transform: `${isOpen ? 'rotateZ(180deg)' : 'rotateZ(0deg)'}`}}></Image>
            <div>{t("product_model_card.change_model")}</div>
          </button>
        }
        <button className="global-button is-grey" onClick={() => setIsOpen(!isOpen)}>
        <Image src="/button_icons/arrow_down.svg" width={18} height={18} alt="down arrow" style={{transform: `${isOpen ? 'rotateZ(180deg)' : 'rotateZ(0deg)'}`, transition: 'transform 200ms ease'}}></Image>
          <div>{t("product_model_card.seeModelDetails")}</div>
        </button>
        </div>
      </div>
    )
  }
  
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

  const iffKeys = useMemo(
    () =>
      allKeys.filter(
        key =>
          props[key]?.segment === 'identification' &&
          props[key]?.model === true &&
          !key.includes('asset_serial_number') &&
          !segregatedFieldKeys.includes(key),
      ),
    [allKeys, props],
  );

  const modelDescriptionFields = useMemo(
    () =>
      allKeys.filter(
        key =>
          props[key]?.segment === 'model' &&
          props[key]?.model === true &&
          !props[key]?.readOnly  && !key.includes('product_image') &&
          !segregatedFieldKeys.includes(key),
      ),
    [allKeys, props],
  );

  const resourceFields = useMemo(
    () =>
      allKeys.filter(
        key =>
          props[key]?.segment === 'resource' &&
          props[key]?.model === true &&
          !props[key]?.readOnly &&
          !segregatedFieldKeys.includes(key),
      ),
    [allKeys, props],
  );

  const instructionFields = useMemo(
    () =>
      allKeys.filter(
        key =>
          props[key]?.segment === 'instruction' &&
          props[key]?.model === true &&
          !props[key]?.readOnly &&
          !segregatedFieldKeys.includes(key),
      ),
    [allKeys, props],
  );

  const operationParameter = useMemo(
    () =>
      allKeys.filter(
        key =>
          props[key]?.segment === 'parameter' &&
          props[key]?.model === true &&
          !props[key]?.readOnly &&
          !segregatedFieldKeys.includes(key),
      ),
    [allKeys, props],
  );

  const renderRelationshipDataTable = () => {
      const props = (templateProperties) ?? {};
  
      if (!props || typeof props !== 'object') return [];
  
      const rows =  Object.keys(props)
        .filter(k => props[k]?.segment === 'component')
        .map(k => {
          const prop = props[k];
          const title = prop.title ?? k;
  
          return {
            id: k,
            productType: prop.relationship ? formatProductType(prop.relationship) : '-',
            componentName: title,
            className: prop.class ?? '-',
            relationType: prop.relationship_type ?? '-',
            component: prop.description ?? '-',
            isCustom: prop.isCustom ?? false
          };
        });
  
    if (!rows.length) return null;
  
    const componentNameBody = (row: any) => (
      <div className="component-cell">{row.componentName}</div>
    );
  
    const componentBody = (row: any) => (
      <div className="component-cell">{row.component ?? '-'}</div>
    );
  
    const TagSection = (row: any) => (
      <div className="tag-wrapper-with-actions">
        <Tag
          value={row.isCustom ? 'Custom' : 'Standard'}
          className={row.isCustom ? 'tag-custom' : 'tag-standard'}
        />
      </div>
    );
  
    return (
      <div className="section-wrapper">
      <div className="relationships-header-wrapper -mb-2">
        <p className="section-title-relationships">{t("overview:relationship")}</p>
        <img
          src="/button_icons/checkmark-circle-02.svg"
          alt="Verified"
          className="checkmark-icon"
        />
      </div>
      <DataTable
        value={rows}
        dataKey="id"
        stripedRows
        className="relationships-datatable"
      >
        <Column field="productType" header="Product Type" sortable />
        <Column body={componentNameBody} header="Component Name" sortable />
        <Column field="className" header="Class" sortable />
        <Column field="relationType" header="Relationship" sortable />
        <Column body={componentBody} header="Component" />
        <Column body={TagSection} header="" bodyClassName="tag-column-narrow" />
      </DataTable>
      </div>
    );
  };
  

  return (
    <div className="pm-card-wrapper">
      <div className="pm-header">
        <span className="pm-title">{t("overview:model")}</span>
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
        {renderCardSection("Resource and Documentation", resourceFields)}
        {renderCardSection("Safety and Usage Instruction", instructionFields)}
        {renderCardSection("Operational Parameters", operationParameter)}
        {renderRelationshipDataTable()}
      </Panel>
    </div>
  );
};

export default ProductModelSection;
