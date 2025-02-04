import React, { useState, useEffect, useRef } from "react";
import { DataTable, DataTableRowEditCompleteEvent } from "primereact/datatable";
import { Column, ColumnEditorOptions } from "primereact/column";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Dropdown, DropdownChangeEvent } from "primereact/dropdown";
import { Toast } from "primereact/toast";
import axios from "axios";
import { showToast } from "@/utility/toast";
import { useRouter } from "next/router";
import { Checkbox } from "primereact/checkbox";
import {getCompanyIfricId} from "@/utility/asset"
const BACKEND_API_URL = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;

interface MappedField {
  id: number;
  erpField: string;
  iffField: string;
  isNew: boolean;
  isEditing: boolean;
}

interface IffField {
  value: string;
  label: string;
  segment?: string;
}

interface MappedFieldsTableProps {
  companyId: string;
  erpFields: Record<string, string>;
  erpName: string;
  onFieldMappingsChange: (fieldMappings: Record<string, string>) => void;
  accessGroup:any
}

const MappedFieldsTable: React.FC<MappedFieldsTableProps> = ({
  erpFields,
  erpName,
  accessGroup
}) => {
  const [mappedFields, setMappedFields] = useState<MappedField[]>([]);
  const [iffFields, setIffFields] = useState<IffField[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [editingRows, setEditingRows] = useState<Record<number, boolean>>({});
  const [showAgain, setShowAgain] = useState(true);
  const toast = useRef<Toast>(null);
  const tooltipContent = "You dont have Access"

  useEffect(() => {
    fetchCommonTemplate();
  }, []);

  useEffect(() => {
    if (Object.keys(erpFields).length > 0) {
      const initialMappedFields = Object.entries(erpFields).map(
        ([erpField, iffField], index) => ({
          id: index + 1,
          erpField: erpField.split(".").pop() || erpField,
          iffField,
          isNew: false,
          isEditing: false,
        })
      );
      setMappedFields(initialMappedFields);
    } else {
      setMappedFields([]);
    }
  }, [erpFields]);

  const fetchCommonTemplate = async () => {
    try {
      const response = await axios.get(
        `${BACKEND_API_URL}/templates/template-name/`,
        {
          params: { name: "Common" },
        }
      );
      if (response.data && response.data.length > 0) {
        const template = response.data[0];
        const extractedFields = extractIFFFields(template);
        setIffFields(extractedFields);
      } else {
        console.error("No template data received");
        showToast(toast, "error", "Error", "No template data received");
      }
    } catch (error:any) {
      console.error("Error fetching Common template:", error);
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch Common template");
      }
    } finally {
      setLoading(false);
    }
  };

  const extractIFFFields = (template: any): IffField[] => {
    const fields: IffField[] = [];
    Object.entries(template.properties).forEach(
      ([key, property]: [string, any]) => {
        if (!key.startsWith("eclass")) {
          fields.push({
            value: key,
            label: key,
            segment: property.segment,
          });
        }
      }
    );
    return fields;
  };

  const handleAddRow = () => {
    const newRow: MappedField = {
      id: Date.now(),
      erpField: "",
      iffField: "",
      isNew: true,
      isEditing: true,
    };
    setMappedFields((prev) => [...prev, newRow]);
    setEditingRows((prev) => ({ ...prev, [newRow.id]: true }));
  };

  const handleDeleteRow = (rowId: number) => {
    setMappedFields((prev) => prev.filter((field) => field.id !== rowId));
    showToast(toast, "success", "Success", "Row deleted successfully");
  };

  const handleSave = async () => {
    const validMappings = mappedFields.filter(
      (field) => field.erpField && field.iffField
    );

    const restructuredData = {
      erp_name: erpName,
      fields: {
        products: validMappings.reduce((acc, mapping) => {
          const fieldName = mapping.erpField.replace(/^products\./, "");
          acc[fieldName] = mapping.iffField;
          return acc;
        }, {} as Record<string, string>),
      },
    };
    try {
      const response = await axios.patch(
        `${BACKEND_API_URL}/templates/${erpName}`,
        restructuredData
      );

      if (response.data.status === 204) {
        showToast(
          toast,
          "success",
          "Success",
          "Field mappings saved successfully"
        );
        setMappedFields((prev) => {
          const updatedFields = prev.map((field) => ({
            ...field,
            isNew: false,
          }));
          return updatedFields;
        });
      } else {
        showToast(toast, "error", "Error", response.data.message as string);
      }
    } catch (error) {
      console.error("Error saving field mappings:", error);
      showToast(toast, "error", "Error", "Failed to save field mappings");
    }
  };

  const onRowEditComplete = (e: DataTableRowEditCompleteEvent) => {
    const { newData, index } = e;
    const updatedFields = mappedFields.map((field, i) =>
      i === index
        ? { ...field, ...newData, isNew: true, isEditing: false }
        : field
    );
    setMappedFields(updatedFields);
    setEditingRows((prev) => {
      const newEditingRows = { ...prev };
      delete newEditingRows[newData.id];
      return newEditingRows;
    });
  };

  const erpFieldEditor = (options: ColumnEditorOptions) => {
    if (!options.rowData.isNew) {
      return options.value;
    }
    return (
      <InputText
        className="erp-input"
        value={options.value}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          const newData = { ...options.rowData, erpField: e.target.value };
          setMappedFields((prev) =>
            prev.map((field) =>
              field.id === options.rowData.id ? newData : field
            )
          );
          if (options.editorCallback) {
            options.editorCallback(e.target.value);
          }
        }}
      />
    );
  };

  const iffFieldEditor = (options: ColumnEditorOptions) => {
    if (!options.rowData.isNew) {
      const field = iffFields.find((f) => f.value === options.value);
      return field ? field.label : options.value;
    }
    return (
      <div className="  flex justify-content-between align-items-center mapped-dropdown">
        <Dropdown
          appendTo="self"
          value={options.value}
          options={iffFields}
          onChange={(e: DropdownChangeEvent) => {
            const newData = { ...options.rowData, iffField: e.value };
            setMappedFields((prev) =>
              prev.map((field) =>
                field.id === options.rowData.id ? newData : field
              )
            );
            if (options.editorCallback) {
              options.editorCallback(e.value);
            }
          }}
          optionLabel="label"
          placeholder="Select IFF Field"
        />
        <img
          className="dropdown-icon-img"
          src="/dropdown-icon.svg"
          alt="dropdown-icon"
        />
      </div>
    );
  };

  const deleteRowTemplate = (rowData: MappedField) => {
    if (rowData.isNew) {
      return (
        <Button
          icon="pi pi-times"
          className="p-button-rounded p-button-text p-button-plain"
          onClick={() => handleDeleteRow(rowData.id)}
          style={{ color: "grey" }}
        />
      );
    }
    return null;
  };

  const handleSync = async () => {
    try {
      const response = await axios.post(
        `${BACKEND_API_URL}/model-object/create-model`,
        {
          erp_name: erpName,
          company_ifric_id: getCompanyIfricId()
        }
      );
      if (response.status === 201) {
        showToast(
          toast,
          "success",
          "Success",
          "Successfully synchronized and updated the template model tree"
        );
      } else {
        showToast(toast, "error", "Error", "Failed to sync and update");
      }
    } catch (error:any) {
      console.error("Error during sync:", error);
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to sync and update template model tree");
      }
    }
  };
  const rowEditorTemplate = (rowData: MappedField) => {
    if (rowData.isNew) {
      if (rowData.isEditing) {
        return (
          <div className="flex justify-content-center">
            <Button
              icon="pi pi-check"
              onClick={() => {
                onRowEditComplete({
                  originalEvent: new Event("rowEditComplete"),
                  data: rowData,
                  newData: rowData,
                  index: mappedFields.findIndex(
                    (field) => field.id === rowData.id
                  ),
                } as any);
              }}
              className="p-button-rounded p-button-text"
            />
          </div>
        );
      } else {
        return (
          <div className="flex justify-content-center">
            <Button
              icon="pi pi-pencil"
              onClick={() => {
                setEditingRows((prev) => ({
                  ...prev,
                  [rowData.id]: true,
                }));
              }}
              className="p-button-rounded p-button-text"
            />
          </div>
        );
      }
    }
    return null;
  };

  const header = (
    <div className="flex justify-content-between align-items-center">
      <h3 className="map-field-heading">Mapped fields</h3>
      <div>
        <Button
          label="Save"
          icon="pi pi-save"
          onClick={handleSave}
          className="p-button-secondary mr-2 map-field-btn"
          disabled={!accessGroup?.update}
          tooltip={!accessGroup?.update ? tooltipContent : undefined}
          tooltipOptions={{ position: 'bottom', showOnDisabled: true }}
        />
        <Button
          icon="pi pi-plus"
          onClick={handleAddRow}
          className="p-button-success mr-2 map-field-btn"
          disabled={!accessGroup?.update}
          tooltip={!accessGroup?.update ? tooltipContent : undefined}
          tooltipOptions={{ position: 'bottom', showOnDisabled: true }}
        />
      </div>
    </div>
  );

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="mapped-fields-table w-6">
      <Toast ref={toast} />
      <DataTable
        value={mappedFields}
        header={header}
        editMode="row"
        dataKey="id"
        editingRows={editingRows}
        onRowEditChange={(e) => setEditingRows(e.data)}
        onRowEditComplete={onRowEditComplete}
        className="erp-data-table"
      >
        <Column
          field="erpField"
          header="ERP Field"
          editor={(options) => erpFieldEditor(options)}
          //   style={{ width: "35%" }}
        />
        <Column
          field="iffField"
          header="IFF Field"
          editor={(options) => iffFieldEditor(options)}
          body={(rowData: MappedField) => {
            const field = iffFields.find((f) => f.value === rowData.iffField);
            return field ? field.label : rowData.iffField;
          }}
          // style={{ width: "35%" }}
        />

        <Column
          body={(rowData) => rowEditorTemplate(rowData)}
          headerStyle={{ width: "20%", minWidth: "8rem" }}
          bodyStyle={{ textAlign: "center" }}
        />
        <Column
          body={deleteRowTemplate}
          headerStyle={{ width: "10%", minWidth: "8rem" }}
          bodyStyle={{ textAlign: "center" }}
        />
      </DataTable>
      <div className="flex justify-content-between align-items-center mt-4">
        <div className="flex align-items-center">
          <Checkbox
            inputId="showAgain"
            checked={!showAgain}
            onChange={(e) => setShowAgain(!e.checked)}
          />
          <label htmlFor="showAgain" className="ml-2">
            Never show this again
          </label>
        </div>
        <Button
          label="Sync"
          icon="pi pi-sync"
          className="p-button-primary map-field-btn"
          onClick={handleSync}
          disabled={!accessGroup?.create}
          tooltip={!accessGroup?.create ? tooltipContent : undefined}
          tooltipOptions={{ position: 'bottom', showOnDisabled: true }}
        />
      </div>
    </div>
  );
};

export default MappedFieldsTable;
