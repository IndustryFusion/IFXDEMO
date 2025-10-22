import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { TriStateCheckbox } from "primereact/tristatecheckbox";
import { useEffect, useRef, useState } from "react";
import { RootState } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import { RiDeleteBinLine } from "react-icons/ri";
import "../../styles/asset-overview.css";
import { getCompanyIfricId } from "@/utility/asset";
import { updateAccessGroup, createAccessGroup, deleteAccessGroup, fetchCompanyAccessGroup } from "@/utility/setting";
import axios from "axios";
import { useTranslation } from "next-i18next";

const GroupTable: React.FC<any> = ({ groups, setGroups, filters,setGroupsCount,accessgroupIndexDb }) => {
  const toast = useRef<Toast>(null);
   const [loading, setLoading] = useState(true);
    const textEditor = (options:any) => {
    const { rowData, field, value, editorCallback } = options;
    let disableValue = false;
    const isProtectedGroup = rowData.group_name === 'admin' || rowData.group_name === 'read_only';
    if(isProtectedGroup){
      disableValue = true;
    }
     
    const { t } = useTranslation(["overview", "asset"])
    const handleTriStateChange = () => {
      const newValue = value === true ? false : true;
      editorCallback(newValue);
    };  


    return (
      <>
        {field === "group_name" ? (
          <InputText
            type="text"
            value={value}
            disabled={isProtectedGroup}
            onChange={(e) => editorCallback(e.target.value)}
          />
        ) : (
          <TriStateCheckbox
          className="group-checkbox"
            value={value}
            onChange={handleTriStateChange}
            disabled={isProtectedGroup}
          />
        )}
      </>
    );
  };
  
  useEffect(() => {
    const companyIfricId = accessgroupIndexDb?.company_ifric_id;
    if (companyIfricId) {
      fetchCompanyAccess(companyIfricId);
    }
  }, [accessgroupIndexDb]);


  const handleUpdate = async(value) => {
    const companyIfricId = accessgroupIndexDb?.company_ifric_id;

    if (!companyIfricId) {
      showToast(toast, "error", "Error", "companyIfricId is not defined");
      return;
    }
    try {
      if('_id' in value) {
        const response = await updateAccessGroup(value['_id'], value);
        if(response && response.data) {
          return true;
        }
      } else {
        const response = await createAccessGroup(companyIfricId, value);
        if(response && response.data) {
          return true;
        }
      }
    } catch(error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to update Access group");
      }
      return false;
    }
  }

  const onRowEditComplete = async(e) => {
    let { newData, index } = e;

    if (!accessgroupIndexDb?.access_group_Ifric_Dashboard?.create || !accessgroupIndexDb?.access_group_Ifric_Dashboard?.update) {
      showToast(toast, "error", "Error", "You don't have access to update");
      return;
     }

    if (newData.group_name !== 'admin' && newData.group_name !== 'read_only') {
      let group = [...groups];
      group[index] = newData;
      const response = await handleUpdate(newData);
      if(response){
        setGroups(group);
      }
        if(response && (newData?.group_name === groups[groups.length-1]?.group_name)) { 
          const companyIfricId = accessgroupIndexDb?.company_ifric_id;
          if (companyIfricId) {
            fetchCompanyAccess(companyIfricId);
          }
        }
      } else {
          showToast(toast, "error", "Error", "Modification of admin and read-only groups is not allowed.");
    }
  };

  const groupsColumnConfig = [
    {
      field: "group_name",
      header: t("asset:name"),
      body: (rowData: any) => <span className="group-name-text">{rowData.group_name}</span>,
      columnKey: "groupName",
      editor: (options:any) => textEditor(options),
    },
    {
      field: "create",
      header: t("asset:create"),
      body: (rowData: any) => (
        <span>
          {rowData.create ? (
            <img src="/group-checkbox.svg" alt="true-icon" />
          ) : (
            <img 
            className="false-icon-img"
            src="/close-icon-sm.png" alt="false-icon" />
          )}
        </span>
      ),
      columnKey: "create",
      editor: (options:any) => textEditor(options),
    },
    {
      field: "read",
      header: t("asset:read"),
      body: (rowData: any) => (
        <span >
          {rowData.read ? (
            <img src="/group-checkbox.svg" alt="true-icon" />
          ) : (
            <img
            className="false-icon-img"
            src="/close-icon-sm.png" alt="false-icon" />
          )}
        </span>
      ),
      columnKey: "read",
      editor: (options:any) => textEditor(options),
    },
    {
      field: "update",
      header: t("asset:update"),
      body: (rowData: any) => (
        <span>
          {rowData.update ? (
            <img src="/group-checkbox.svg" alt="true-icon" />
          ) : (
            <img 
            className="false-icon-img"
            src="/close-icon-sm.png" alt="false-icon" />
          )}
        </span>
      ),
      columnKey: "update",
      editor: (options:any) => textEditor(options),
    },
    {
      field: "delete",
      header: t("asset:delete"),
      body: (rowData: any) => (
        <span>
          {rowData.delete ? (
            <img src="/group-checkbox.svg" alt="true-icon" />
          ) : (
            <img
            className="false-icon-img"
            src="/close-icon-sm.png" alt="false-icon" />
          )}
        </span>
      ),
      columnKey: "delete",
      editor: (options:any) => textEditor(options),
    },
    { 
      rowEditor: (rowData: any) => {
        if( rowData?.group_name === "admin" || rowData?.group_name === "read_only"){
          return false
        }
        return true
      },
      width:"100px",
    },
    {
      field:"",
      header:"",
      body:(rowData:any) => {
        return rowData?.group_name === "admin" || rowData?.group_name === "read_only" ? null : 
        (
        <button
          className="btn"
          onClick={() => handleDelete(rowData?._id, rowData?.group_name)}
        >
          <RiDeleteBinLine />
        </button>)
        },
      columnKey: "delete group",
    }
  ];

  const fetchCompanyAccess = async (companyIfricId: string) => {
    setLoading(true);
    try {
      const response = await fetchCompanyAccessGroup(companyIfricId);

      if(response && response.data.length > 0) {
        setGroups(response.data);
      }
    } catch(error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch Company Access group");
      }
    }
    finally{
      setLoading(false)
    }
  }

  const handleDelete = async(id:string, name:string)=>{
    if(!accessgroupIndexDb?.access_group_Ifric_Dashboard?.delete){
      showToast(toast, "error", "Error", "You don't have access to delete");
      return;
    }

    if (name === 'admin' || name === 'read_only') {
      showToast(toast, "error", "Error", "Cannot delete the admin or read-only group");
      return;
    }

    if(id === undefined){
      const updatedGroups = groups.filter((group:({string:string}) )=>group?.group_name !== name); 
      setGroups(updatedGroups);
      setGroupsCount(updatedGroups?.length)
      showToast(toast, "success", "Success", "Deleted Company Access group");
    } else {
        try{
          const response = await deleteAccessGroup(id);
          
          if(response?.data?.acknowledged && response?.status === 200){
            const updatedGroups = groups.filter((group:({string:string}) )=>group?._id !== id);
            setGroups(updatedGroups);
            setGroupsCount(updatedGroups?.length)
            showToast(toast, "success", "Success", "Deleted Company Access group");
          }
      } catch(error) {
        if (axios.isAxiosError(error) && error.response) {
          showToast(toast, "error", "Error", error.response?.data.message);
        } else {
          showToast(toast, "error", "Error", "Failed to delete Company Access group");
        }
      }
    }
  }


  return (
    <>
      <Toast ref={toast} />
      <DataTable
        key={`group-table-${groups.length}`} 
        value={groups}
        className="groups-table"
        tableStyle={{
          width: "100%",
          overflow: "auto",
          padding: "10px 0px 10px 24px",
        }}
        editMode="row"
        onRowEditComplete={onRowEditComplete}
        filters={filters}
        globalFilterFields={['group_name']}
      >
        {groupsColumnConfig.map((col,index) => (
          <Column key={col.columnKey || `col-${index}`} {...col} />
        ))}
      </DataTable>
    </>
  );
};

export default GroupTable;
