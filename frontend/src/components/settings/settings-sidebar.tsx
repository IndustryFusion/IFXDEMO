import { useState } from "react";


const SettingsSidebar: React.FC<any> = ({ setSettingsBreadCrumbs, setShowContent }) => {
  const [currentTab, setCurrentTab] = useState("Profile");

  const handleTabChange = (tab: string) => {
    setCurrentTab(tab);
    setShowContent(tab);
  }

  return (
    <>
      <div className="settings_nav_wrapper">
        <div className="settings_nav_header">
          <h3 className="settings_title">Settings</h3>
        </div>
        <div className="settings_nav_content">
          <div className="second-item">
            <h4 className="settings_nav_title no_margin">Personal settings</h4>
            <ul className="nav-list">
              <button className={`settings_sidebar_button ${currentTab === "Profile" ? 'active' : ''}`}
                onClick={() => {
                  handleTabChange("Profile");
                  setSettingsBreadCrumbs({
                    home: { label: "Personal Settings" },
                    items: [{ label: "Profile" }]
                  })
                }}
              >
                <img src="/settings/profile-icon.svg" alt="docs-icon" className="mr-2" />
                <div>Profile</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Account" ? 'active' : ''}`} disabled>
                <img src="/settings/account.svg" alt="docs-icon" className="mr-2" />
                <div>Account</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Notifications" ? 'active' : ''}`} disabled>
                <img src="/settings/notification.svg" alt="docs-icon" className="mr-2" />
                <div>Notifications</div>
              </button>
            </ul>
          </div>
          <div className="second-item">
            <h4 className="settings_nav_title">Company settings</h4>
            <ul className="nav-list">
              <button className={`settings_sidebar_button ${currentTab === "Company" ? 'active' : ''}`} onClick={() => {
                handleTabChange("Company");
                setSettingsBreadCrumbs({
                  home: { label: "Company Settings" },
                  items: [{ label: "Company" }]
                })
              }}>
                <img src="/settings/company.svg" alt="docs-icon" className="mr-2" />
                <div>Company</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Plans" ? 'active' : ''}`} onClick={() => {
                handleTabChange("Plans");
                setSettingsBreadCrumbs({
                  home: { label: "Company Settings" },
                  items: [{ label: "Plans" }]
                })
              }}>
                <img src="/settings/plans.svg" alt="docs-icon" className="mr-2" />
                <div>Plans</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Billing" ? 'active' : ''}`} onClick={() => {
                handleTabChange("Billing");
                setSettingsBreadCrumbs({
                  home: { label: "Company Settings" },
                  items: [{ label: "Billing" }]
                })
              }}>
                <img src="/settings/billing.svg" alt="docs-icon" className="mr-2" />
                <div>Billing</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Certificates" ? 'active' : ''}`} onClick={() => {
                handleTabChange("Certificates");
                setSettingsBreadCrumbs({
                  home: { label: "Company Settings" },
                  items: [{ label: "Certificates" }]
                })
              }}>
                <img src="/settings/certificate_icon.svg" alt="docs-icon" className="mr-2" />
                <div>Certificates</div>
              </button>
              {/* <button className={`settings_sidebar_button ${currentTab === "Verification" ? 'active' : ''}`} onClick={() => {
                handleTabChange("Verification");
                setSettingsBreadCrumbs({
                  home: { label: "Company Settings" },
                  items: [{ label: "Verification" }]
                })
              }}>
                <img src="/settings/verified_icon.svg" alt="docs-icon" className="mr-2" />
                <div>Verification</div>
              </button> */}
            </ul>
          </div>
          <div className="second-item">
            <h4 className="settings_nav_title">Admin settings</h4>
            <ul className="nav-list">
              <button className={`settings_sidebar_button ${currentTab === "Company Verification" ? 'active' : ''}`} onClick={() => {
                handleTabChange("Company Verification");
                setSettingsBreadCrumbs({
                  home: { label: "Admin Settings" },
                  items: [{ label: "Company Verification" }]
                })
              }}>
                <img src="/settings/file-validation.svg" alt="docs-icon" className="mr-2" />
                <div>Company Verification</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "User Management" ? 'active' : ''}`}
                onClick={() => {
                  handleTabChange("User Management");
                  setSettingsBreadCrumbs({
                    home: { label: "Admin Settings" },
                    items: [{ label: "User Management" }]
                  })
                }}
              >
                <img src="/settings/user-multiple.svg" alt="docs-icon" className="mr-2" />
                <div>User Management</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Access Groups" ? 'active' : ''}`}
                onClick={() => {
                  handleTabChange("Access Groups");
                  setSettingsBreadCrumbs({
                    home: { label: "Admin Settings" },
                    items: [{ label: "Access Groups" }]
                  })
                }}
              >
                <img src="/settings/user-group.svg" alt="docs-icon" className="mr-2" />
                <div>Access Groups</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Integrations" ? 'active' : ''}`}
                onClick={() => {
                  handleTabChange("Integrations");
                  setSettingsBreadCrumbs({
                    home: { label: "Admin Settings" },
                    items: [{ label: "Integrations" }]
                  })
                }}>
                <img src="/settings/integration.svg" alt="docs-icon" className="mr-2" />
                <div>Integrations</div>
              </button>
            </ul>
          </div>
          <div className="second-item">
            <h4 className="settings_nav_title">PDT Creator settings</h4>
            <ul className="nav-list">
              {/* <button className={`settings_sidebar_button ${currentTab === "ERPSettings" ? 'active' : ''}`}
                onClick={() => {
                  handleTabChange("ERP Settings");
                  setSettingsBreadCrumbs({
                    home: { label: "DPP Creator Settings" },
                    items: [{ label: "ERP Settings" }]
                  })
                }}
              >
                <div>ERP Settings</div>
              </button> */}
              <button className={`settings_sidebar_button ${currentTab === "SyncHistory" ? 'active' : ''}`}
                onClick={() => {
                  handleTabChange("Sync History");
                  setSettingsBreadCrumbs({
                    home: { label: "PDT Creator Settings" },
                    items: [{ label: "Sync History" }]
                  })
                }}
              >
                <div>Sync History</div>
              </button>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default SettingsSidebar;
