import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { useState } from "react";
import { useTranslation } from "next-i18next";

interface AddUserTableProps {
  hideColumn?: boolean;
  tableWidth?: string;
  userData: Record<string, any>[];
  saveUserData: (data: any) => void;
}

const AddUserTable: React.FC<AddUserTableProps> = ({
  hideColumn,
  tableWidth,
  userData,
  saveUserData,
}) => {
  const { t } = useTranslation(["overview", "placeholder"]);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const toggleExpand = (productId: string) => {
    setExpandedRows((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };

  const productColumnsConfigs = [
    {
      header: t("overview:product"),
      columnKey: "product",
      field: "product",
      body: (rowData: any) => (
        <p className="product-table-text m-0">{rowData?.product}</p>
      ),
    },
    {
      header: t("overview:last_active"),
      columnKey: "last_active",
      field: "last_active",
      hide: hideColumn,
    },
    {
      header: t("overview:product_roles"),
      columnKey: "product_roles",
      field: "product_roles",
      body: (rowData: any) => {
        const options = rowData.product_roles.map((role: {}) => ({
          name: role,
          product: rowData.product,
        }));
        const defaultValue =
          rowData.user_role.length > 0
            ? { name: rowData.user_role, product: rowData.product }
            : options[0];
        const isExpanded = expandedRows[rowData.product];

        return (
          <div className="product-dropdown flex" style={{ width: "100%" }}>
            <Dropdown disabled
              value={defaultValue}
              options={options}
              onChange={(e) => handleSelectDropDown(e.value)}
              valueTemplate={(option) =>
                selectedValueTemplate(option, rowData.product, isExpanded)
              }
              itemTemplate={optionTemplate}
              optionLabel="name"
              style={{ width: "100%" }}
            />
            <img
              className="dropdown-icon-img"
              src="/dropdown-icon.svg"
              alt="dropdown-icon"
              style={{
                right: "10px",
                top: "48%",
                width: "8px",
              }}
            />
          </div>
        );
      },
    },
  ];

  const handleSelectDropDown = async (value: {
    name: string;
    product: string;
  }) => {
    const productValues = [...userData];
    productValues.forEach((data) => {
      if (data.product == value.product) {
        data.user_role = value.name;
      }
    });
    saveUserData(productValues);
  };

  const selectedValueTemplate = (
    option: { name: string; product: string },
    productId: string,
    isExpanded: boolean
  ) => {
    if (option) {
      const maxLength = 30;
      const displayText =
        isExpanded || option.name.length <= maxLength
          ? option.name
          : `${option.name.slice(0, maxLength)}`;

      return (
        <div
          style={{
            whiteSpace: "normal",
            wordWrap: "break-word",
            maxWidth: "calc(100% - 20px)",
            cursor: "pointer",
          }}
          // onClick={(e: React.MouseEvent<HTMLDivElement>) => {
          //   e.stopPropagation();
          //   toggleExpand(productId);
          // }}
          data-pr-tooltip={
            option.name.length > maxLength ? option.name : undefined
          }
        >
          {displayText}
          {option.name.length > maxLength && !isExpanded && (
            <span style={{ marginLeft: "10px", color: "black" }}>......</span>
          )}
        </div>
      );
    }
    return <span>Select a role</span>;
  };

  const optionTemplate = (option: { name: string; product: string }) => {
    return (
      <div
        style={{
          whiteSpace: "normal",
          wordWrap: "break-word",
          maxWidth: "100%",
        }}
      >
        {option.name}
      </div>
    );
  };

  return (
    <>
      <DataTable
        value={userData}
        className="add-user-table"
        tableStyle={{
          width: tableWidth,
          overflow: "auto",
          padding: "10px",
          marginBottom: "20px",
        }}
      >
        {productColumnsConfigs.map(
          (col) => !col.hide && <Column key={col.columnKey} {...col} />
        )}
      </DataTable>
    </>
  );
};

export default AddUserTable;
