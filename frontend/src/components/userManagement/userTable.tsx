import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import "../../styles/asset-overview.css";
import "../../styles/user-management.css";
import { FilterState } from "@/interfaces/userTypes";
import { ContextMenu } from "primereact/contextmenu";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { RootState } from "@/redux/store";
import { useDispatch, useSelector } from "react-redux";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import { RiDeleteBinLine } from "react-icons/ri";
import { CgProfile } from "react-icons/cg";
import { IoSettingsOutline } from "react-icons/io5";
import UserDetailsDialog from './user-details-dialog';
import { deleteCompanyUser, getUserProductAccessGroup, getAccessGroupById, getCompanyUser } from "@/utility/setting";
import axios from "axios";
import moment from "moment";
import { getAccessGroup } from "@/utility/indexed-db";
import { trimFileName } from "@/utility/text-format";

interface UserTableProps {
  filters: FilterState;
  accessgroupIndexDb:any
  setUsersCount:any
}

interface Product {
  product: string;
  product_roles: string[];
  last_active: string;
  user_role: string;
}

interface User {
  name: string;
  access: string[];
  img: string;
  add_by: string;
  date_added: string;
  date_updated: string;
  status: string;
  id: string;
  email: string;
}

const UserTable:React.FC<UserTableProps> = ({filters, accessgroupIndexDb,setUsersCount}) => {
  const cm = useRef(null);
  const router = useRouter();
  const toast = useRef<Toast>(null);
  const [usersData, setUsersData] = useState<Record<string, any>[]>([]);
  const [selectedUser, setSelectedUser] = useState<{ id: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [showContextMenu, setShowContextMenu] = useState(true);
  const [showUserDetailsDialog, setShowUserDetailsDialog] = useState(false);

  const menuModel = [
    // {
    //   label: "Settings",
    //   icon:  <IoSettingsOutline  />
    // },
    {
      label: "View Profile",
      icon:<CgProfile />,
      command: () => setShowUserDetailsDialog(true)
     },
    // {
    //   label: "Delete",
    //   disabled: !accessgroupIndexDb?.access_group_Ifric_Dashboard || !accessgroupIndexDb?.access_group_Ifric_Dashboard.delete,
    //   icon:  <RiDeleteBinLine />,
    //   command:()=>{
    //     if (selectedUser) {
    //       handleDelete(selectedUser.id);
    //     }
    //   }
    // },
  ]
  useEffect(() => {
    const companyIfricId = accessgroupIndexDb?.company_ifric_id;
    if (companyIfricId) {
      fetchUsers(companyIfricId);
    }
  }, [accessgroupIndexDb]);

  // const handleDelete = async(id:string)=>{
  //   try{
  //     const response = await deleteCompanyUser(id);
  //     if(response?.data?.acknowledged && response?.status === 200){
  //       const updatedUsers = usersData.filter((user:any )=> user?.id !== id);
  //       setUsersData(updatedUsers)
  //       setUsersCount(updatedUsers?.length)
  //       showToast(toast, "success", "Success", "Deleted Company Users");
  //     }
  //   }catch(error){
  //     if (axios.isAxiosError(error) && error.response) {
  //       showToast(toast, "error", "Error", error.response?.data.message);
  //     } else {
  //       showToast(toast, "error", "Error", "Failed to delete Company Users");
  //     }
  //   }
  //  }
   const handleClick = (event: any, rowData:User) => {

    event.preventDefault();
    setSelectedUser(rowData)
    cm.current.show(event);
  };

   const handleUserSelect = (data:User) => {

    setSelectedUser(data);
    setShowUserDetailsDialog(true);
  };


  const userColumnConfig = [
    {
      selectionMode: "multiple" as "multiple",
      headerStyle: { width: "1rem" },
      columnKey: "userSelectCheckBox",
    },
    {
      field: "name",
      header: <div className="flex gap-1 align-items-center">
              <p className="m-0">Name </p>
              <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
              </div>,
      body: (rowData: any) => {
        return (
          <div className="flex gap-2 align-items-center" onClick={()=> handleUserSelect(rowData)}>
            {rowData && rowData?.img && rowData?.img !== "NULL" ? (
              <img
                src={rowData.img}
                alt="profile-image"
                className="profile-picture"
              />
            ) : (
              <div className="no-product-img">{rowData.name[0].toUpperCase()}</div>
            )}
            <div>
              <p className="m-0 mb-1 profile-name">{rowData.name}</p>
              <p className="m-0 user-email">{trimFileName(rowData.email, 22)}</p>
            </div>
          </div>
        );
      },
      columnKey: "userName",
      sortable:true
    },
    {
      field: "access",
      header: "Access",
      body: (rowData: any) => {
        return (
          <div>
            {rowData.access.map((item: string, index: number) => {
              if (item === "admin") {
                return <span key={`${item}-${index}`} className="user_access_pill is_admin">{item} </span>;
              } else if (item === "create") {
                return <span key={`${item}-${index}`} className="user_access_pill is_create">{item} </span>;
              }else if (item === "read") {
                return <span key={`${item}-${index}`} className="user_access_pill is_read">{item} </span>;
              }else if (item === "update") {
                  return <span key={`${item}-${index}`} className="user_access_pill is_update">{item} </span>;
              }
              else if (item === "delete") {
                return <span key={`${item}-${index}`} className="user_access_pill is_delete">{item} </span>;
               } else {
                return <span key={`${item}-${index}`} className="user_access_pill">{item}</span>;
              }
            })}
          </div>
        );
      },
      columnKey: "Access",
    },
    {
      field: "last_active",
      header: <div className="flex gap-1 align-items-center">
      <p className="m-0">Add By</p>
      <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>,
      body: (rowData: any) => <span>{trimFileName(rowData.add_by, 22)}</span>,
      columnKey: "AddBy",
      sortable:true
    },
    {
      field: "date_added",
      header: <div className="flex gap-1 align-items-center">
      <p className="m-0">Added</p>
      <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>,
      body: (rowData: any) => <span>{rowData.date_added}</span>,
      columnKey: "DateAdded",
      sortable:true
    },
    {
      field: "date_updated",
      header: <div className="flex gap-1 align-items-center">
      <p className="m-0">Updated</p>
      <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>,
      body: (rowData: any) => <span>{rowData.date_updated}</span>,
      columnKey: "DateUpdated",
      sortable:true
    },
    {
      header:<div className="flex gap-1 align-items-center">
      <p className="m-0">Status</p>
      <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
      </div>,
      body: (rowData: any) =>{
        return(
          <div className="flex ">
            {rowData.status === "active" ? <div className="active-icon"></div> : <div className="pending-icon"></div>}
             <span className={rowData.status === "active" ? "active-text": "pending-text"}>{rowData.status}</span>
          </div>
        )
      },
      columnKey: "Status",
      sortable:true
    },
    {
        header:"",
        body: (rowData:any)=>{
          return(
            <button
            className="transparent-btn"
            onClick={(e)=>handleClick(e, rowData)}
            >
          <i className="pi pi-ellipsis-v context-menu-icon" style={{fontSize:"12px"}}></i>
            </button>
          )
        } ,
        columnKey: "actions" 
    }
  ];

  const fetchUsers = async(companyIfricId :string) => {
    setLoading(true);
    try{
      const response = await getCompanyUser(companyIfricId);
      if(response && response.data.length > 0) {
        const userData: User[] = [];
        for(let i = 0; i < response.data.length; i++) {
          let user: User = {
            name: response.data[i].user_name,
            access: [],
            img: '',
            date_added: (response.data[i].meta_data && response.data[i].meta_data.created_at) ? moment(response.data[i].meta_data.created_at).format("DD-MM-YYYY HH:mm") : "",
            date_updated: (response.data[i].meta_data && response.data[i].meta_data.updated_at) ? moment(response.data[i].meta_data.updated_at).format("DD-MM-YYYY HH:mm") : "",
            add_by: response.data[i].meta_data ? response.data[i].meta_data.add_by : "",
            status: "active",
            id: response.data[i]['_id'],
            email: response.data[i].user_email
          };
          user.name = response.data[i].user_name;
          const productAccessResponse = await getUserProductAccessGroup(response.data[i]['_id']);
          user.access = [];
          if(productAccessResponse && productAccessResponse.data.length > 0) {
            for(let j = 0; j < productAccessResponse.data.length; j++) {
              let accessGroupData = await getAccessGroupById(productAccessResponse.data[j].access_group_id);
              if(accessGroupData && Object.keys(accessGroupData.data).length > 0) {
                accessGroupData = accessGroupData.data;
                for (const key in accessGroupData) {
                  if(user.access.length == 3 || (user.access.length > 0 && user.access[0] == 'admin')) {
                    break;
                  }
                  if(key == 'group_name' && accessGroupData[key] == 'admin') {
                    user.access.push(accessGroupData[key]);
                    break;
                  } else if(accessGroupData[key] == true && !user.access.includes(key)){
                    user.access.push(key);
                  }
                }
              }
            }
          }
          userData.push(user);
        }
        setUsersData(userData);
      }
    } catch(error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch Company Users");
      }
    }
    finally {
      setLoading(false);
    }
  }
  
  

  return (
    <>
     <Toast ref={toast} />
    {showContextMenu && 
    <ContextMenu
    model={menuModel}
    ref={cm}
    className='global_context_menu'
    />
    } 
      <DataTable
        key={`user-table-${usersData.length}`} 
        value={usersData}
        className="userdata-table"
        tableStyle={{
          width: "100%",
          overflow: "auto",
          padding: "10px 0px 10px 24px",
        }}
        selectionMode="multiple"
        filters={filters}
        globalFilterFields={['name','email','date_added','last_active','status']}
        onContextMenuSelectionChange={(e) => setSelectedUser(e.value)}
        onContextMenu={(e) => cm.current.show(e.originalEvent)}
      >
        {userColumnConfig.map((col) => (
          <Column key={col.columnKey} {...col} />
        ))}
        
      </DataTable>
       <UserDetailsDialog 
        visible={showUserDetailsDialog}
        onHide={() => setShowUserDetailsDialog(false)}
        userId={selectedUser?.id}
      />
    </>
  );
};

export default UserTable;
