import { Dialog } from "primereact/dialog";
import SettingsSidebar from "./settings-sidebar";
import "../../styles/settings/settings.css"
import ProfileContent from "./profile-content";
import UserManagement from "./user-management";
import { useState } from "react";
import SyncHistory from "./sync-history";
import ErpSettings from "./erp-settings";
import { BreadCrumb } from "primereact/breadcrumb";
import CompanyProfile from "./company-profile";
import PlansSettings from "./plans-settings";
import { DialogRefreshProvider } from "@/utility/dialog-refresh-provider";

const SettingsDialog: React.FC<any> = ({ visible, setVisible }) => {

  const [showContent, setShowContent] = useState("Profile");
  const [settingsBreadcrumbs, setSettingsBreadCrumbs] = useState({
    home: { label: "Personal Settings" },
    items: [{ label: "Profile" }]
  });

  return (
    <>
    <DialogRefreshProvider>
      <Dialog
        header="Details"
        visible={visible}
        style={{ width: "100vw", maxWidth: "1230px", padding: "0px" }}
        onHide={() => {
          if (!visible) return;
          setVisible(false);
        }}
        className="settings-dialog"
        resizable={false}
      >

        <div className="flex">
          <div className="settings-left-content">
            <SettingsSidebar
              setSettingsBreadCrumbs={setSettingsBreadCrumbs}
              setShowContent={setShowContent}
            />
          </div>
          <div className="settings-right-content">
            <div className="settings_header">
              <BreadCrumb model={settingsBreadcrumbs.items} home={settingsBreadcrumbs.home} />
              <button className="settings_close_btn">
                <img
                  className="close-icon"
                  onClick={() => setVisible(false)}
                  src="/settings/close_icon.svg"
                  alt="close-icon"
                />
              </button>
            </div>
            <div className="settings_main_content">
            {showContent === "Profile" &&
              <ProfileContent />
            }
            {showContent === "Company" &&
              <CompanyProfile />
            }
            {showContent === "Plans" &&
            <PlansSettings />
            }
            {showContent === "User Management" && <UserManagement
              tabActive="Users"
              setVisible={setVisible}
              settingsBreadcrumbs={settingsBreadcrumbs}
            />}
            {showContent === "Access Groups" && <UserManagement
              tabActive="Groups"
              setVisible={setVisible}
              settingsBreadcrumbs={settingsBreadcrumbs}
            />}
            {showContent === "Sync History" && <SyncHistory
              setVisible={setVisible}
              settingsBreadcrumbs={settingsBreadcrumbs}
            />}
            {showContent === "ERP Settings" && <ErpSettings
              setVisible={setVisible}
              settingsBreadcrumbs={settingsBreadcrumbs}
            />}
            </div>
          </div>
        </div>
      </Dialog>
      </DialogRefreshProvider>
    </>
  )
}

export default SettingsDialog;