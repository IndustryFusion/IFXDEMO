
import React, { useState, useEffect } from 'react';
import { DataTable }       from 'primereact/datatable';
import { Column }          from 'primereact/column';
import { Tag }             from 'primereact/tag';
import { Button }          from 'primereact/button';

import AddRelationshipDialog from './add-relationships-dialog';
import type { RelationshipSectionProps } from './types';

import { formatProductType } from '@/utility/pdt-form/utils';
import '@/styles/pdt-form/relationships-section.css';
import { createModelCustomProperties } from '@/utility/templates';
import { getAccessGroup } from "@/utility/indexed-db";
import { useRouter } from 'next/router';
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/redux/store";

export const RelationshipsSection: React.FC<RelationshipSectionProps> = ({
  schema,
  setSchema,
  templates,
  toast,
  setAllComponentStatus
}) => {

  const [showDialog,        setShowDialog]        = useState(false);
  const [productType,       setProductType]       = useState('');
  const [classType,         setClassType]         = useState('');
  const [componentName,     setComponentName]     = useState('');
  const [relationshipType,  setRelationshipType]  = useState('');
  const [componentCode,     setComponentCode]     = useState('');
  const router = useRouter(); 
  const lastStatusRef = React.useRef<"complete" | "inComplete" | null>(null);
  const templateDetails = useSelector(
    (state: RootState) => state.templates.templateDetails
  );

  const [rows, setRows] = useState(() => {
    const props = schema.properties ?? {};

    return Object.keys(props)
      .filter(k => props[k]?.segment === 'component')
      .map(k => {
        const prop  = props[k];
        const title = prop.title ?? k;         

        return {
          id            : k,
          productType   : prop.relationship
                          ? formatProductType(prop.relationship)
                          : '-',
          componentName : title,               
          className     : prop.class ?? '-',
          relationType  : prop.relationship_type ?? '-',
          component     : prop.description ?? '-',   
          isCustom      : prop.isCustom ?? false              
        };
      });
  });

  useEffect(() => {
    if(rows) {
      let count = 0;
      rows.forEach((value: Record<string,any>) => {
        if (
          value &&
          !(value.productType === '-' && value.productType === "") &&
          !(value.componentName === '-' && value.componentName === "") &&
          !(value.className === '-' && value.className === "") &&
          !(value.relationType === '-' && value.relationType === "") &&
          !(value.component === '-' && value.component === "")
        ) {
          count + 1; // Only count valid values
        }
      });
      console.log("count ",count)
      const newComponentStatus: "complete" | "inComplete" = count > 0 && count === rows.length ? "complete" : "inComplete"
    
      if (lastStatusRef.current !== newComponentStatus && setAllComponentStatus) {
        lastStatusRef.current = newComponentStatus;         
        setAllComponentStatus((p) => ({ ...p, "Relationships": newComponentStatus }));
      }
    }
      
  }, [rows]);

  const componentNameBody = (row: any) => (
    <div className="component-cell">{row.componentName}</div>
  );

  const componentBody = (row: any) => (
    <div className="component-cell">{row.component ?? '-'}</div>
  );

  const TagSection = (row: any) => {
    return (
      <div className="tag-wrapper-with-actions">
        <Tag
          value={row.isCustom ? 'Custom' : 'Standard'}
          className={row.isCustom ? 'tag-custom' : 'tag-standard'}
        />

        {row.isCustom && !router.pathname.includes("view") && (
          <div className="tag-actions">
            <button
              className="edit-icon-button"
              title="Edit"
              onClick={() => console.log('Edit', row)}
            >
              <img src="/button_icons/pencil-edit-02.svg" alt="Edit" />
            </button>

            <button
              className="delete-icon-button"
              title="Delete"
              onClick={() => setRows(prev => prev.filter(r => r.id !== row.id))}
            >
              <img src="/button_icons/delete-02.svg" alt="Delete" />
            </button>
          </div>
        )}
      </div>
    );
  };

  /* ───────────── add-row handler from the dialog ────── */
  const handleAddRelationship = async () => {
    try {
      if (!productType || !classType || !componentName || !relationshipType)
      return;

      const companyData = await getAccessGroup();
      const selectedTemplate = templates.find((data) => data.title === schema.title);
      const selectedProductTypeTemplate = templateDetails[productType];
      const key = `has${componentName.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join("")}`;
      const createData = {
        company_ifric_id: companyData.company_ifric_id,
        product_type: schema["$id"],
        template_id: selectedTemplate.id,
        apply_to_template: true,
        properties: JSON.stringify({
          [key]: {
          relationship: selectedProductTypeTemplate ? selectedProductTypeTemplate.id : componentName,
          class: classType,
          relationship_type: relationshipType,
          title: componentName,
          description: componentCode,
          segment: "component",
          model: false,
          isCustom: true,
          owner_ref: "application"
        }})
      }

      await createModelCustomProperties(createData);

      setRows(prev => [
        ...prev,
        {
          id           : `custom_${Date.now()}`,
          productType,
          componentName,
          className     : classType,
          relationType  : relationshipType,
          component     : componentCode,
          isCustom      : true         
        }
      ]);

      setSchema((prev: any) => ({
        ...prev,
        properties: { ...prev.properties, 
            [key]: {
            relationship: selectedProductTypeTemplate ? selectedProductTypeTemplate.id : componentName,
            class: classType,
            relationship_type: relationshipType,
            title: componentName,
            description: componentCode,
            segment: "component",
            model: false,
            isCustom: true,
            owner_ref: "application"
          }
        }
      }))


      setProductType('');
      setClassType('');
      setComponentName('');
      setRelationshipType('');
      setComponentCode('');
      setShowDialog(false);
    } catch(error: any) {
      toast.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error?.response?.data?.message ?? 'Add Relation failed',
      });
    }
  };

  return (
    <div className="section-wrapper">
      <div className="relationships-header-wrapper -mb-2">
        <p className="section-title-relationships">Relationships</p>
        <span className="global-required-asterisk">*</span>
        {
          lastStatusRef.current === "complete" ?
          <img
            src="/button_icons/checkmark-circle-02.svg"
            alt="Verified"
            className="checkmark-icon-connectivity"
          />
          :
          <img
            src="/button_icons/alert-circle.svg"
            alt="alert"
            className="global-header-icon"
          />
        }
      </div>

      <DataTable value={rows} dataKey="id" stripedRows className="relationships-datatable">
        <Column field="productType"   header="Product Type"   sortable />
        <Column body={componentNameBody} header="Component Name" sortable />
        <Column field="className"     header="Class"          sortable />
        <Column field="relationType"  header="Relationship"   sortable />
        <Column body={componentBody}  header="Component" />
        <Column body={TagSection}     header="" bodyClassName="tag-column-narrow" />
      </DataTable>

      {!router.pathname.includes("view") && <div className="add-relationships-btn">
        <Button
          className="global-button is-grey add-custom-field-button"
          raised
          onClick={() => setShowDialog(true)}
        >
          <img src="/button_icons/add-01.svg" width={12} height={12} alt="Add" />
          <span>Add Relationships</span>
        </Button>
      </div>}


      <AddRelationshipDialog
        visible={showDialog}
        onHide={() => setShowDialog(false)}
        onSave={handleAddRelationship}
        productType={productType}
        setProductType={setProductType}
        componentName={componentName}
        setComponentName={setComponentName}
        classType={classType}
        setClassType={setClassType}
        relationshipType={relationshipType}
        setRelationshipType={setRelationshipType}
        componentCode={componentCode}
        setComponentCode={setComponentCode}
        templates={templates}
      />
    </div>
  );
};
