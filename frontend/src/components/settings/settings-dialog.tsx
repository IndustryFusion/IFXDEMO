import { Dialog } from "primereact/dialog";
import SettingsSidebar from "./settings-sidebar";
import "../../styles/settings.css"
import ProfileContent from "./profile-content";
import UserManagement from "./user-management";
import { useState } from "react";
import SyncHistory from "./sync-history";
import ErpSettings from "./erp-settings";

const SettingsDialog:React.FC<any> =({visible, setVisible})=>{

  const [showContent, setShowContent] = useState("Profile");
  const[ settingsBreadcrumbs, setSettingsBreadCrumbs ]= useState({
    home: { label: "Personal Settings" },
    items: [{ label: "Profile" }]
  });
  
    return(
        <>
         <Dialog
        header="Details"
        visible={visible}
        style={{ width: "80vw" }}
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
            setSettingsBreadCrumbs ={setSettingsBreadCrumbs}
            setShowContent={setShowContent}
            />
            </div>
            <div className="settings-right-content">     
            {showContent=== "Profile" && 
            <ProfileContent
            setVisible={setVisible}
            settingsBreadcrumbs={settingsBreadcrumbs}
            />
            }
            {showContent=== "UserManagement" && <UserManagement 
             tabActive="Users"
            setVisible={setVisible}
            settingsBreadcrumbs={settingsBreadcrumbs}
            />}
            {showContent==="AccessGroups" && <UserManagement
            tabActive="Groups" 
            setVisible={setVisible}
            settingsBreadcrumbs={settingsBreadcrumbs}
            />}
            {showContent==="SyncHistory" && <SyncHistory  
            setVisible={setVisible}
            settingsBreadcrumbs={settingsBreadcrumbs}
            />}
            {showContent==="ERPSettings" && <ErpSettings 
            setVisible={setVisible}
            settingsBreadcrumbs={settingsBreadcrumbs}
            />}


            </div>
        </div>
      </Dialog>    
      </>
    )
}

export default SettingsDialog;