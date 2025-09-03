
import React, { useState } from "react";
import { Dialog }    from "primereact/dialog";
import { Dropdown }  from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Button }    from "primereact/button";
import TemplateDropdown from '@/components/render-field/product-model-dropdown';
import classOptions        from "@/data/class-options.json";
import relationshipOptions from "@/data/relationship-options.json";

import "@/styles/pdt-form/add-relationships-dialog.css";


export interface DropdownOption {
  label: string;
  value: string;
}

interface Props {

  visible: boolean;
  onHide: () => void;
  onSave: () => void;

 
  productType: string;
  setProductType: (v: string) => void;

  componentName: string;
  setComponentName: (v: string) => void;

  classType: string;
  setClassType: (v: string) => void;

  relationshipType: string;
  setRelationshipType: (v: string) => void;
  componentCode: string;             
    setComponentCode: (v: string) => void; 

  templates: any[];          
}


const AddRelationshipDialog: React.FC<Props> = ({
  visible,
  onHide,
  onSave,

  productType,
  setProductType,

  componentName,
  setComponentName,

  classType,
  setClassType,

  relationshipType,
  setRelationshipType,
  componentCode,            
  setComponentCode,
  templates
}) => {

  const productOptions: DropdownOption[] = templates.map(t => ({
    label: t.title,
    value: t.title
  }));


  const handleProductChange = (val: string) => {
    setProductType(val);
    setComponentName(val);          
  };

  const handleNodeSelect = async (
    nodeType: 'template' | 'modelObject',
    data: any,
    templateData?: any,
  ) => {
    setProductType(data.title);
    setComponentName(data.title);     
  }

  const footer = (
    <div className="sub-schema-all-footer">
      <Button className="global-button is-grey" onClick={onHide}>
        <span>Discard</span>
        <img src="/button_icons/cancel-circle.svg" alt="" />
      </Button>

      <Button
        className="global-button"
        onClick={onSave}
        disabled={
          !productType || !componentName || !classType || !relationshipType
        }
      >
        <span>Add Component</span>
      </Button>
    </div>
  );


  return (
    <Dialog
      header={<><span className="dialog-title">Add Relationship</span> <span className="global-pill-input">Custom</span></>}
      visible={visible}
      onHide={onHide}
      footer={footer}
      breakpoints={{ "960px": "90vw" }}
      style={{ width: "37rem" }}
      className="custom-relationship-dialog"
      modal
      dismissableMask
      closeOnEscape
    >
      {/* PRODUCT TYPE -------------------------------------------------- */}

      <div className="field-group">
        <label>Product Type</label>
        <div className="product-type-row">
          <div className="dropdown-with-icon">
            <TemplateDropdown
              templates={templates}
              modelObjects={[]}
              onNodeSelect={handleNodeSelect}
              templateName={componentName}  
              disableTemplateSelection={false}
              onDraftSelect={() => {}}
              source="fromRelationship"
            />

            {/* <Dropdown
              value={productType}
              options={productOptions}
              onChange={e => handleProductChange(e.value)}
              placeholder="Select or Enter Product Type"
              panelClassName="global_dropdown_panel"
              filter
              editable
              className="ifx-dropdown-with-icon w-full"
            /> */}
          </div>
        </div>
      </div>

      {/* COMPONENT NAME ------------------------------------------------ */}
      <div className="field-group">
        <label>Component Name</label>
        <InputText
          value={componentName}
          onChange={e => setComponentName(e.target.value)}
          className="w-full ifx-input-text"
        />
      </div>

      {/* CLASS --------------------------------------------------------- */}
      <div className="field-group">
        <label>Class</label>
        <div className="dropdown-with-icon">
          <Dropdown
            value={classType}
            options={classOptions as DropdownOption[]}
            onChange={e => setClassType(e.value)}
            placeholder="Select Class"
            className="ifx-dropdown-with-icon"
            panelClassName="global_dropdown_panel"
          />
        </div>
      </div>

      {/* RELATIONSHIP -------------------------------------------------- */}
      <div className="field-group">
        <label>Relationship</label>
        <div className="dropdown-with-icon">
          <Dropdown
            value={relationshipType}
            options={relationshipOptions as DropdownOption[]}
            onChange={e => setRelationshipType(e.value)}
            placeholder="Select Relationship"
            className="ifx-dropdown-with-icon"
            panelClassName="global_dropdown_panel"
          />
        </div>
      </div>

      <div className="field-group">
        <label>Component</label>
        <InputText
          value={componentCode}
          onChange={e => setComponentCode(e.target.value)}
          placeholder="Enter Component"
          className="w-full ifx-input-text"
        />
      </div>

    </Dialog>
  );
};

export default AddRelationshipDialog;
