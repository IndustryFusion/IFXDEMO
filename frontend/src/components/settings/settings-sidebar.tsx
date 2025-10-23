import { useEffect, useState } from "react";
import { useTranslation } from "next-i18next";

const SettingsSidebar: React.FC<any> = ({ setSettingsBreadCrumbs,  showContent, setShowContent }) => {
  const [currentTab, setCurrentTab] = useState("Profile");
  const { t } = useTranslation("settings");
  const handleTabChange = (tab: string) => {
    setCurrentTab(tab);
    setShowContent(tab);
  }

  useEffect(() => {
    if (showContent === "Plans") {
        setCurrentTab("Plans")
    }
    if (showContent === "Verification") {
      setCurrentTab("Verification")
  }
}, [])

  return (
    <>
      <div className="settings_nav_wrapper">
        <div className="settings_nav_header">
          <h3 className="settings_title">{t("settings")}</h3>
        </div>
        <div className="settings_nav_content">
          <div className="second-item">
            <h4 className="settings_nav_title no_margin">{t("personal_settings")}</h4>
            <ul className="nav-list">
              <button className={`settings_sidebar_button ${currentTab === "Profile" ? 'active' : ''}`}
                onClick={() => {
                  handleTabChange("Profile");
                  setSettingsBreadCrumbs({
                    home: { label: t("personal_settings")},
                    items: [{ label: t("profile")}]
                  })
                }}
              >
                <img src="/settings/profile-icon.svg" alt="docs-icon" className="mr-2" />
                <div>{t("profile")}</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Account" ? 'active' : ''}`} disabled>
                <img src="/settings/account.svg" alt="docs-icon" className="mr-2" />
                <div>{t("account")}</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Notifications" ? 'active' : ''}`} disabled>
                <img src="/settings/notification.svg" alt="docs-icon" className="mr-2" />
                <div>{t("notification")}</div>
              </button>
            </ul>
          </div>
          <div className="second-item">
            <h4 className="settings_nav_title">{t("company_settings")}</h4>
            <ul className="nav-list">
              <button className={`settings_sidebar_button ${currentTab === "Plans" ? 'active' : ''}`} onClick={() => {
                handleTabChange("Plans");
                setSettingsBreadCrumbs({
                  home: { label: t("company_settings") },
                  items: [{ label: t("plans") }]
                })
              }}>
                <img src="/settings/plans.svg" alt="docs-icon" className="mr-2" />
                <div>{t("plans")}</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Billing" ? 'active' : ''}`} onClick={() => {
                handleTabChange("Billing");
                setSettingsBreadCrumbs({
                  home: { label: t("company_settings") },
                  items: [{ label: t("billing") }]
                })
              }}>
                <img src="/settings/billing.svg" alt="docs-icon" className="mr-2" />
                <div>{t("billing")}</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Certificates" ? 'active' : ''}`} onClick={() => {
                handleTabChange("Certificates");
                setSettingsBreadCrumbs({
                  home: { label:  t("company_settings")},
                  items: [{ label:  t("certificates") }]
                })
              }}>
                <img src="/settings/certificate_icon.svg" alt="docs-icon" className="mr-2" />
                <div>{t("certificates")}</div>
              </button>
            </ul>
          </div>
          <div className="second-item">
            <h4 className="settings_nav_title">{t("admin_settings")}</h4>
            <ul className="nav-list">
              <button className={`settings_sidebar_button ${currentTab === "User Management" ? 'active' : ''}`}
                onClick={() => {
                  handleTabChange("User Management");
                  setSettingsBreadCrumbs({
                    home: { label: t("admin_settings") },
                    items: [{ label:t("user_mngt") }]
                  })
                }}
              >
                <img src="/settings/user-multiple.svg" alt="docs-icon" className="mr-2" />
                <div>{t("user_mngt")}</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Access Groups" ? 'active' : ''}`}
                onClick={() => {
                  handleTabChange("Access Groups");
                  setSettingsBreadCrumbs({
                    home: { label:  t("admin_settings") },
                    items: [{ label:  t("access_grp") }]
                  })
                }}
              >
                <img src="/settings/user-group.svg" alt="docs-icon" className="mr-2" />
                <div>{t("access_grp")}</div>
              </button>
              <button className={`settings_sidebar_button ${currentTab === "Integrations" ? 'active' : ''}`}
                disabled>
                <img src="/settings/integration.svg" alt="docs-icon" className="mr-2" />
                <div>{t("integrations")}</div>
              </button>
            </ul>
          </div>
          <div className="second-item">
            <h4 className="settings_nav_title">{t("pdt_crt_settings")}</h4>
            <ul className="nav-list">
              <button className={`settings_sidebar_button ${currentTab === "Event Logs" ? 'active' : ''}`}
                onClick={() => {
                  handleTabChange("Event Logs");
                  setSettingsBreadCrumbs({
                    home: { label: t("pdt_crt_settings") },
                    items: [{ label: t("event_log")}]
                  })
                }}
              >
                <div>{t("event_log")}</div>
              </button>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default SettingsSidebar;
