import React, { useMemo } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';                
import type { MachineModelSectionProps } from './types';
import '@/styles/pdt-form/relationships-section.css';  
import { formatProductType } from '@/utility/pdt-form/utils';
export const RelationshipsSection: React.FC<MachineModelSectionProps> = ({
  schema,
}) => {

  const rows = useMemo(() => {
    const props = schema.properties ?? {};
    return Object.keys(props)
      .filter(k => props[k]?.segment === 'component')
      .map(k => {
        const prop = props[k];
        const hasRelationship = !!prop.relationship;
  
        return {
          id           : k,
          productType  : hasRelationship ? formatProductType(prop.relationship) : '-',
          componentName: hasRelationship ? prop.title : k,  
          className    : prop.class ?? '-',
          relationType : prop.relationship_type ?? '-',
        };
      });
  }, [schema]);
  

  if (!rows.length) return null;           


  const componentBody = (row: any) => (
    <div className="component-cell">
      <span>{row.componentName}</span>
    </div>
  );
  
  
  const TagSection = (row: any) => (
    <>
      <Tag
        value="Standard"
        className="tag-standard"
      />
    </>
  );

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

     
      <DataTable
        value={rows}
        dataKey="id"
        stripedRows
        className="relationships-datatable"
      >
        <Column field="productType"  header="Product Type"  sortable />
        <Column field="componentName" header="Component Name" sortable />
        <Column field="className"     header="Class"         sortable />
        <Column field="relationType"  header="Relationship"  sortable />
        <Column header="Component" body={componentBody} />
        <Column header="" body={TagSection} bodyClassName="tag-column-narrow" />
      </DataTable>
    </div>
  );
};
