import { Dialog } from "primereact/dialog";
import SettingsSidebar from "./settings-sidebar";
import "../../styles/settings/settings.css"
import ProfileContent from "./profile-content";
import UserManagement from "./user-management";
import { useEffect, useState } from "react";
import ErpSettings from "./erp-settings";
import { BreadCrumb } from "primereact/breadcrumb";
import PlansSettings from "./plans-settings";
import { DialogRefreshProvider } from "@/utility/dialog-refresh-provider";
import BillingSettings from "./billing-settings";
import Certificates from "./certificates";
import SyncHistory from "./sync-history";
import { useTranslation } from "next-i18next";

interface SettingsDialogProps {
  visible: boolean,
  setVisible: any,
  verifyCompany?: boolean
  buyPlans?: boolean
}
const SettingsDialog: React.FC<SettingsDialogProps> = ({ visible, setVisible, buyPlans }) => {
 const { t } = useTranslation(["settings"]);
  const [showContent, setShowContent] = useState("Profile");
  const [settingsBreadcrumbs, setSettingsBreadCrumbs] = useState({
    home: { label: t("settings:personal_settings") },
    items: [{ label:  t("settings:persons") }]
  });

  useEffect(() => {
    if (buyPlans) {
      setShowContent("Plans");
      setSettingsBreadCrumbs({
        home: { label:  t("settings:company_settings")  },
        items: [{ label: t("settings:plans")  }]
      })
    }
  }, [buyPlans])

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
                showContent={showContent}
              />
            </div>
            <div className="settings-right-content">
              <div className="settings_header">
                <BreadCrumb model={settingsBreadcrumbs.items} home={settingsBreadcrumbs.home} />
                <button className="settings_close_btn" onClick={() => setVisible(false)}>
                  <img
                    className="close-icon"
                    src="/settings/close_icon.svg"
                    alt="close-icon"
                  />
                </button>
              </div>
              <div className="settings_main_content">
                {showContent === "Profile" &&
                  <ProfileContent />
                }
                {showContent === "Plans" &&
                  <PlansSettings />
                }
                {showContent === "Billing" &&
                  <BillingSettings />
                }
                {showContent === "Certificates" &&
                  <Certificates />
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
                {showContent === "Event Logs" && <SyncHistory />}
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