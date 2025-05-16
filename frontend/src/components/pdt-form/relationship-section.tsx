
import React, { useState } from 'react';
import { DataTable }       from 'primereact/datatable';
import { Column }          from 'primereact/column';
import { Tag }             from 'primereact/tag';
import { Button }          from 'primereact/button';

import AddRelationshipDialog from './add-relationships-dialog';
import type { RelationshipSectionProps } from './types';

import { formatProductType } from '@/utility/pdt-form/utils';
import '@/styles/pdt-form/relationships-section.css';


export const RelationshipsSection: React.FC<RelationshipSectionProps> = ({
  schema,
  templates
}) => {

  const [showDialog,        setShowDialog]        = useState(false);
  const [productType,       setProductType]       = useState('');
  const [classType,         setClassType]         = useState('');
  const [componentName,     setComponentName]     = useState('');
  const [relationshipType,  setRelationshipType]  = useState('');
  const [componentCode,     setComponentCode]     = useState('');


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
          component     : title                
        };
      });
  });


  const componentNameBody = (row: any) => (
    <div className="component-cell">{row.componentName}</div>
  );

  const componentBody = (row: any) => (
    <div className="component-cell">{row.component ?? '-'}</div>
  );

  const TagSection = (row: any) => {
    const isCustom = row.id.toString().startsWith('custom_');

    return (
      <div className="tag-wrapper-with-actions">
        <Tag
          value={isCustom ? 'Custom' : 'Standard'}
          className={isCustom ? 'tag-custom' : 'tag-standard'}
        />

        {isCustom && (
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
  const handleAddRelationship = () => {
    if (!productType || !classType || !componentName || !relationshipType)
      return;

    setRows(prev => [
      ...prev,
      {
        id           : `custom_${Date.now()}`,
        productType,
        componentName,
        className     : classType,
        relationType  : 'Custom',
        component     : componentCode         
      }
    ]);


    setProductType('');
    setClassType('');
    setComponentName('');
    setRelationshipType('');
    setComponentCode('');
    setShowDialog(false);
  };

  return (
    <div className="section-wrapper">
      <div className="relationships-header-wrapper">
        <p className="section-title-relationships">Relationships</p>
        <span className="global-required-asterisk">*</span>
        <img
          src="/button_icons/checkmark-circle-02.svg"
          alt="Verified"
          className="checkmark-icon"
        />
      </div>

      <DataTable value={rows} dataKey="id" stripedRows className="relationships-datatable">
        <Column field="productType"   header="Product Type"   sortable />
        <Column body={componentNameBody} header="Component Name" sortable />
        <Column field="className"     header="Class"          sortable />
        <Column field="relationType"  header="Relationship"   sortable />
        <Column body={componentBody}  header="Component" />
        <Column body={TagSection}     header="" bodyClassName="tag-column-narrow" />
      </DataTable>

      <div className="add-relationships-btn">
        <Button
          className="global-button is-grey add-custom-field-button"
          raised
          onClick={() => setShowDialog(true)}
        >
          <img src="/button_icons/add-01.svg" width={12} height={12} alt="Add" />
          <span>Add Relationships</span>
        </Button>
      </div>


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
