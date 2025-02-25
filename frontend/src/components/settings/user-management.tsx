import { FilterState } from "@/interfaces/userTypes";
import { RootState } from "@/redux/store";
import { getAccessGroup } from "@/utility/indexed-db";
import { showToast } from "@/utility/toast";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { TabPanel, TabView } from "primereact/tabview";
import { Toast } from "primereact/toast";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import UserTable from "../userManagement/userTable";
import GroupTable from "../userManagement/groupTable";
import { useRouter } from "next/router";
import { BreadCrumb } from "primereact/breadcrumb";
import { fetchCompanyAccessGroup, getCompanyUser } from "@/utility/setting";
import axios from "axios";
import DataBanner from "./data-banner";
import '../../styles/add-user.css'

enum FilterMatchMode {
  CONTAINS = "contains",
  STARTS_WITH = "startsWith",
  ENDS_WITH = "endsWith",
}

const UserManagement: React.FC<any> = ({
  setVisible,
  setShowContent,
  settingsBreadcrumbs,
  tabActive,
}) => {
  const [usersCount, setUsersCount] = useState(0);
  const [groupsCount, setGroupsCount] = useState(0);
  const [globalFilterValue, setGlobalFilterValue] = useState("");
  const [filters, setFilters] = useState<FilterState>({
    global: {
      value: null as string | null,
      matchMode: FilterMatchMode.CONTAINS,
    },
    name: {
      value: null as string | null,
      matchMode: FilterMatchMode.STARTS_WITH,
    },
    email: {
      value: null as string | null,
      matchMode: FilterMatchMode.STARTS_WITH,
    },
    last_active: {
      value: null as string | null,
      matchMode: FilterMatchMode.CONTAINS,
    },
    date_added: {
      value: null as string | null,
      matchMode: FilterMatchMode.STARTS_WITH,
    },
    status: {
      value: null as string | null,
      matchMode: FilterMatchMode.STARTS_WITH,
    },
    group_name: {
      value: null as string | null,
      matchMode: FilterMatchMode.STARTS_WITH,
    },
  });
  const router = useRouter();
  //   const { query } = router;
  const [activeTab, setActiveTab] = useState(tabActive || "Users");
  const [companyIfricId, setCompanyIfricId] = useState<string | null>(null);
  const toast = useRef<Toast>(null);
  const [groupData, setGroupData] = useState<Record<string, any>[]>([]);
  const [groupNameCount, setGroupNameCount] = useState<number>(1);
  const [accessgroupIndexDb, setAccessgroupIndexedDb] = useState<any>(null);

  const home = settingsBreadcrumbs.home;
  const items = settingsBreadcrumbs.items;

  useEffect(() => {
    const fetchAccessGroupAndCompanyId = async () => {
      try {
        const data = await getAccessGroup();
        setAccessgroupIndexedDb(data);
        setCompanyIfricId(data?.company_ifric_id || null);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response) {
          showToast(toast, "error", "Error", error.response?.data.message);
        } else {
          showToast(toast, "error", "Error", "Failed to fetch access group data");
        }
      }
    };

    fetchAccessGroupAndCompanyId();
  }, []);

  useEffect(() => {
    if (companyIfricId) {
      fetchUserCount();
      fetchCompanyAccess();
    }
  }, [companyIfricId]);
  const fetchUserCount = async () => {
    if (!companyIfricId) {
      showToast(toast, "error", "Error", "Company ID is missing");
      return;
    }
    try {
      const response = await getCompanyUser(companyIfricId);
      if (response && response.data.length > 0) {
        setUsersCount(response.data.length);
      }
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch Company Users");
      }
    }
  };

  const fetchCompanyAccess = async () => {
    if (!companyIfricId) return;
    try {
      const response = await fetchCompanyAccessGroup(companyIfricId);
      if (response && response.data.length > 0) {
        setGroupData(response.data);
        setGroupsCount(response.data.length);
      }
    } catch (error) {

      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch Company Access group");
      }
    }
  };

  const hasCreatePermission =
    accessgroupIndexDb?.access_group_Ifric_Dashboard?.create;
  const hasReadPermission =
    accessgroupIndexDb?.access_group_Ifric_Dashboard?.read;
  const hasUpdatePermission =
    accessgroupIndexDb?.access_group_Ifric_Dashboard?.update;
  const hasDeletePermission =
    accessgroupIndexDb?.access_group_Ifric_Dashboard?.delete;

  const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    let _filters = { ...filters };
    _filters["global"].value = value;
    setFilters(_filters);
    setGlobalFilterValue(value);
  };

  const addGroup = () => {
    const newGroup = {
      group_name: `group_${groupNameCount}`,
      create: false,
      read: false,
      update: false,
      delete: false,
    };
    const newGroupsData = [...groupData, newGroup];
    setGroupNameCount(groupNameCount + 1);
    setGroupData(newGroupsData);
    setGroupsCount(newGroupsData?.length);
  };

  const tooltipContent = "You don't have access !";

  return (
    <div className="settings_tab_content">
      <DataBanner />
      <div className="user-manage-header">
        <TabView
          className="asset-tabs"
          activeIndex={activeTab === "Users" ? 0 : 1}
          onTabChange={(e) => setActiveTab(e.index === 0 ? "Users" : "Groups")}
        >
          <TabPanel header="Users"></TabPanel>
          <TabPanel header="Groups"></TabPanel>
        </TabView>
      </div>
      <div>
        {activeTab === "Users" && (
          <div>
            <div className="flex justify-content-between user-table-header ">
              <div>
                <p className="total-users-text">
                  <span className="asset-count mr-1">{usersCount}</span>
                  <span className="asset-text">Users</span>
                </p>
              </div>
              {/* <div className="flex gap-5 align-items-center ">
                <Button
                  className="add-user-btn  flex justify-content-center align-items-center border-none black_button_hover"
                  onClick={() => setShowContent("Add User")}
                  disabled={!hasCreatePermission}
                  tooltip={!hasCreatePermission ? tooltipContent : undefined}
                  tooltipOptions={{ position: "bottom", showOnDisabled: true }}
                >
                  Add User
                  <img
                    src="/add.svg"
                    width="15"
                    style={{ marginLeft: "8px" }}
                    alt="plus icon"
                  />
                </Button>
              </div> */}
            </div>
            <div className="flex justify-content-between table-subheader">
              <div className="search-container">
                <img src="/search_icon.svg" alt="search-icon" />
                <InputText
                  className="search-input"
                  value={globalFilterValue}
                  onChange={onGlobalFilterChange}
                  placeholder="Search"
                />
              </div>
              <div
                className="hover_state_group"
                style={{ paddingTop: "7px", paddingRight: "14px" }}
              >
                <img
                  src="/filter_icon.svg"
                  alt="group-icon"
                  style={{ marginRight: "8px", marginBottom: "-1px" }}
                />
                <span className="filter-text">Filter</span>
              </div>
            </div>
            <UserTable
              filters={filters}
              setUsersCount={setUsersCount}
              accessgroupIndexDb={accessgroupIndexDb}
            />
          </div>
        )}
        {activeTab === "Groups" && (
          <>
            <div className="flex justify-content-between align-items-center user-table-header ">
              <div>
                <p className="total-users-text">
                  <span className="asset-count mr-1">{groupsCount}</span>
                  <span className="asset-text">Access Groups</span>
                </p>
                <div className="search-container mt-16">
                  <img src="/search_icon.svg" alt="search-icon" />
                  <InputText
                    className="search-input"
                    value={globalFilterValue}
                    onChange={onGlobalFilterChange}
                    placeholder="Search"
                  />
                </div>
              </div>
              {/* <Button
                onClick={addGroup}
                className="add-user-btn  flex justify-content-center align-items-center border-none black_button_hover"
                disabled={!hasCreatePermission}
                tooltip={!hasCreatePermission ? tooltipContent : undefined}
                tooltipOptions={{ position: "bottom", showOnDisabled: true }}
              >
                Create User Group
                <img
                  src="/add.svg"
                  width="15"
                  alt="plus icon"
                  style={{ marginLeft: "8px" }}
                />
              </Button> */}
            </div>
            <GroupTable
              groups={groupData}
              setGroups={setGroupData}
              filters={filters}
              setGroupsCount={setGroupsCount}
              accessgroupIndexDb={accessgroupIndexDb}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
