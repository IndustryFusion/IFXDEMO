import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import "../../styles/user-management.css";
import { IoSettingsOutline } from "react-icons/io5";
import { findAllLogs } from "@/utility/setting";
import { getAccessGroup } from "@/utility/indexed-db";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "primereact/dialog";
import LoadingCircle from "../loading-circle";
import { Toast } from "primereact/toast";
import { showToast } from "@/utility/toast";

interface SyncLog {
  _id: string;
  company_ifric_id: string;
  user_email: string;
  import_mode: string;
  started_at: string;
  ended_at: string;
  total_assets_created: number;
  total_assets_failed: number;
  log_details: string[];
  __v: number;
}

const SyncHistoryTable: React.FC<any> = () => {
  const toast = useRef<Toast>(null);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>();
  const [showDetails, setShowDetails] = useState(false);
  const [selectedRow, setSelectedRow] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const count = 100; // hardcoded
      const company_ifric_id = (await getAccessGroup()).company_ifric_id;
      const response = await findAllLogs(company_ifric_id, count);
      if(response && response.data.length > 0){
        setSyncLogs(response.data);
      }
    }
    catch (error: any) {
      showToast(toast, "error", "Error", error.message);
    }
    finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  // const syncHistoryColumnConfig = [
  //   {
  //     header: () => (
  //       <div className="flex gap-1 align-items-center">
  //         <p className="m-0">User Name </p>
  //         <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
  //       </div>
  //     ),
  //     field: "user_name",
  //     body: (rowData: any) => {
  //       return (
  //         <div className="flex gap-2 align-items-center">
  //           {rowData && rowData?.img && rowData?.img !== "NULL" ? (
  //             <img
  //               src={rowData.img}
  //               alt="profile-image"
  //               className="profile-picture"
  //             />
  //           ) : (
  //             <span>No Image</span>
  //           )}
  //           <div>
  //             <p className="m-0 profile-name">{rowData.user_name}</p>
  //             <p className="m-0 user-email">{rowData.mail_id}</p>
  //           </div>
  //         </div>
  //       );
  //     },
  //     columnKey: "userName",
  //     sortable: true,
  //   },
  //   {
  //     header: () => (
  //       <div className="flex gap-1 align-items-center">
  //         <p className="m-0">Action</p>
  //         <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
  //       </div>
  //     ),
  //     field: "action",
  //     body: (rowData: any) => <span>{rowData.action}</span>,
  //     columnKey: "action",
  //     sortable: true,
  //   },
  //   {
  //     header: () => (
  //       <div className="flex gap-1 align-items-center">
  //         <p className="m-0">Start Date</p>
  //         <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
  //       </div>
  //     ),
  //     field: "start_date",
  //     body: (rowData: any) => <span>{rowData.start_date}</span>,
  //     columnKey: "start_date",
  //     sortable: true,
  //   },
  //   {
  //     header: () => (
  //       <div className="flex gap-1 align-items-center">
  //         <p className="m-0">End Date</p>
  //         <img src="/sort-arrow.svg" alt="sort-arrow-icon" />
  //       </div>
  //     ),
  //     field: "end_date",
  //     body: (rowData: any) => <span>{rowData.end_date}</span>,
  //     columnKey: "end_date",
  //     sortable: true,
  //   },
  //   {
  //     header: "Total Assets Created",
  //     field: "total_asset",
  //     body: (rowData: any) => <span>{rowData.total_asset}</span>,
  //     columnKey: "total_asset",
  //   },
  //   {
  //     header: "Total Not Created Assets",
  //     field: "total_error",
  //     body: (rowData: any) => <span>{rowData.total_error}</span>,
  //     columnKey: "total_error",
  //   },
  //   {
  //     field: "details",
  //     body: (rowData: any) => {
  //       return (
  //         <button
  //           className="flex align-items-center details-btn"
  //           onClick={() => setShowDetails(true)}
  //         >
  //           <IoSettingsOutline className="mr-2 settings-icon" />
  //           <span>Details</span>
  //         </button>
  //       );
  //     },
  //     columnKey: "details",
  //   },
  // ];

  const renderButton = (rowData: any) => {
    return (
      <button
        className="flex align-items-center details-btn"
        onClick={() => handleDetailsClick(rowData)}
      >
        <IoSettingsOutline className="mr-2 settings-icon" />
        <span>Details</span>
      </button>
    );
  };

  const handleDetailsClick = (rowData: any) => {
    setSelectedRow(rowData);
    setShowDetails(true);
  };

  const hideDialog = () => {
    setShowDetails(false);
    setTimeout(() => {
      setSelectedRow(null);
    }, 500);

  };

  const formatDate = (dateString: string | null | undefined): string => {
    if (!dateString) return "-";

    return new Date(dateString).toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };


  return (
    <>
    <Toast ref={toast} />
      {loading ? (
        <LoadingCircle />
      ) : (
        <div>
          <DataTable
            value={syncLogs}
            className="   "
            tableStyle={{
              width: "100%",
              overflow: "auto",
              paddingTop: '12px'
            }}
          >
            {/* {syncHistoryColumnConfig.map((col) => (
          <Column key={col.columnKey} {...col} />
        ))} */}
            <Column field="user_email" header="User email"></Column>
            <Column field="import_mode" header="Actions"></Column>
            <Column field="crud_mode" header="CRUD" body={(rowData) => rowData.crud_mode ? rowData.crud_mode.toUpperCase() : '_'}></Column>
            <Column field="started_at" header="Started at" body={(rowData) => formatDate(rowData.started_at)}></Column>
            <Column field="ended_at" header="Ended at" body={(rowData) => formatDate(rowData.ended_at)}></Column>
            <Column field="total_assets_passed" header="Created assets"></Column>
            <Column field="total_assets_failed" header="Failed assets"></Column>
            <Column field="" header="" body={(rowData) => renderButton(rowData)}></Column>
          </DataTable>
          <Dialog draggable={false} visible={showDetails} onHide={() => hideDialog()} header="Log details" style={{ minWidth: '400px' }}>
            {selectedRow && (
              <div style={{ paddingInline: '20px' }}>
                <p><strong>ID:</strong> {selectedRow.company_ifric_id}</p>
                <p><strong>Email:</strong> {selectedRow.user_email}</p>
                {selectedRow.log_details && (
                  <>
                    <p><strong>Log Details:</strong></p>
                    <ul style={{ lineHeight: '24px' }}>
                      {selectedRow.log_details.map((detail: string, index: number) => (
                        <li key={index}>{detail}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
          </Dialog>
        </div>
      )
      }

    </>
  );
};

export default SyncHistoryTable;
