import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useEffect, useState } from "react";

interface Group {
  group_name: string;
  access: string;
}

const GroupManagementTable = ({ userData }) => {
  const [groupData, setGroupData] = useState<Record<string, any>[]>([]);
  const productColumnsConfigs = [
    {
      header: "Group",
      columnKey: "group_name",
      field: "group_name",
      body:(rowData:any) => <p className={rowData?.access > 0 ? "text-black" : "text-gray"}>
      {rowData?.group_name} </p>
    },
    {
      header: "Access to",
      columnKey: "access",
      field: "access",
      body:(rowData:any) => <p className={rowData?.access > 0 ? "text-black" : "text-gray"}>{rowData?.access} product</p>
    },
    {
      header: "Actions",
      columnKey: "actions", 
      body: (rowData: any) => (
        <i
          className="pi pi-ellipsis-h"
          style={{ fontSize: "16px", cursor: "pointer", marginLeft: "20px" }}
        ></i>
      ),
    },
  ];

  const handleUserData = async () => {
    let finalData: Group[] = [];
    if (userData.length > 0 && userData[0].product_roles.length > 0) {
      userData[0].product_roles.forEach((data) => {
        let count = 0;
        userData.forEach((value) => {
          if (data == value.user_role) {
            count++;
          }
        });
        finalData.push({
          group_name: data,
          access: count.toString(),
        });
      });
      setGroupData(finalData);
    }
  };

  useEffect(() => {
    handleUserData();
  }, [userData]);
  return (
    <>
      <DataTable
        key={`group-table-${groupData.length}`}  
        value={groupData}
        className="  "
        tableStyle={{
          width: "100%",
          overflow: "auto",
          padding: "10px",
          marginBottom: "20px",
        }}
      >
        {productColumnsConfigs.map((col) => (
          <Column key={col.columnKey} {...col} />
        ))}
      </DataTable>
    </>
  );
};

export default GroupManagementTable;
