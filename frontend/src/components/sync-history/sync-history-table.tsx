import { syncHistoryData, userData } from "@/utility/userTable";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import "../../styles/user-management.css";
import { IoSettingsOutline } from "react-icons/io5";

const SyncHistoryTable: React.FC<any> = ({ setShowDetails }) => {
  const { sync_logs } = syncHistoryData;

  const syncHistoryColumnConfig = [
    {
      header: () => (
        <div className="flex gap-1 align-items-center">
          <p className="m-0">User Name </p>
          <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
        </div>
      ),
      field: "user_name",
      body: (rowData: any) => {
        return (
          <div className="flex gap-2 align-items-center">
            {rowData && rowData?.img && rowData?.img !== "NULL" ? (
              <img
                src={rowData.img}
                alt="profile-image"
                className="profile-picture"
              />
            ) : (
              <span>No Image</span>
            )}
            <div>
              <p className="m-0 profile-name">{rowData.user_name}</p>
              <p className="m-0 user-email">{rowData.mail_id}</p>
            </div>
          </div>
        );
      },
      columnKey: "userName",
      sortable: true,
    },
    {
      header: () => (
        <div className="flex gap-1 align-items-center">
          <p className="m-0">Action</p>
          <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
        </div>
      ),
      field: "action",
      body: (rowData: any) => <span>{rowData.action}</span>,
      columnKey: "action",
      sortable: true,
    },
    {
      header: () => (
        <div className="flex gap-1 align-items-center">
          <p className="m-0">Start Date</p>
          <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
        </div>
      ),
      field: "start_date",
      body: (rowData: any) => <span>{rowData.start_date}</span>,
      columnKey: "start_date",
      sortable: true,
    },
    {
      header: () => (
        <div className="flex gap-1 align-items-center">
          <p className="m-0">End Date</p>
          <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
        </div>
      ),
      field: "end_date",
      body: (rowData: any) => <span>{rowData.end_date}</span>,
      columnKey: "end_date",
      sortable: true,
    },
    {
      header: "Total Assets Created",
      field: "total_asset",
      body: (rowData: any) => <span>{rowData.total_asset}</span>,
      columnKey: "total_asset",
    },
    {
      header: "Total Not Created Assets",
      field: "total_error",
      body: (rowData: any) => <span>{rowData.total_error}</span>,
      columnKey: "total_error",
    },
    {
      field: "details",
      body: (rowData: any) => {
        return (
          <button
            className="flex align-items-center details-btn"
            onClick={() => setShowDetails(true)}
          >
            <IoSettingsOutline className="mr-2 settings-icon" />
            <span>Details</span>
          </button>
        );
      },
      columnKey: "details",
    },
  ];

  return (
    <>
      <DataTable
        value={sync_logs}
        className="   "
        tableStyle={{
          width: "100%",
          overflow: "auto",
          padding: "10px",
        }}
      >
        {syncHistoryColumnConfig.map((col) => (
          <Column key={col.columnKey} {...col} />
        ))}
      </DataTable>
    </>
  );
};

export default SyncHistoryTable;
