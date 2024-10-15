import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { Button } from "primereact/button";
import SettingsDialog from "./settings/settings-dialog";
import "../styles/sidebar1.css";

// interface SideBarProps {
//   isOpen: boolean;
//   setIsOpen: Dispatch<SetStateAction<boolean>>;
// }

function Sidebar() {
  const router = useRouter();
  const { t } = useTranslation(["overview", "placeholder"]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [visible, setVisible] = useState(false);


  function handleSidebarClose() {
    setSidebarOpen(false);
  }
  function handleSidebarOpen() {
    if (sidebarOpen === false) {
      setSidebarOpen(true);
    } else {
      return;
    }
  }
  function handleRoute(value: string) {
    router.push(`/${value}`);
  }
  return (
    <div
      className={`sidebar_wrapper ${!sidebarOpen ? "collapse" : ""}`}
      //onClick={handleSidebarOpen}
      //onMouseEnter={handleSidebarOpen}
    >
      <div className="sidebar_header">
        <div className={`sidebar_logo_wrapper ${!sidebarOpen ? "collapse" : ""}`}>
          <Image
            src="/sidebar/logo_expanded.svg"
            alt="IFRIC logo"
            width={200}
            height={0}
            onClick={() => handleRoute("dashboard")}
            style={{ cursor: "pointer",height:"auto" }}
          ></Image>
          <Image
            src="/sidebar/sidebar_collapse_icon.svg"
            width={14}
            height={14}
            alt="collapse_icon"
            onClick={handleSidebarClose}
            className="sidebar_close"
          ></Image>
        </div>
        {!sidebarOpen && (
          <Image
            src="/sidebar/sidebar_expand_icon.svg"
            width={14}
            height={14}
            alt="expand_icon"
            onClick={handleSidebarOpen}
            className="sidebar_open"
          ></Image>
        )}
      </div>
      <div className="sidebar_content">
        <div className="sidebar_link_wrapper">
          <Button
            className={`sidebar_navlink ${
              router.pathname === "/dashboard" ? "is_active" : ""
            }`}
            onClick={() => handleRoute("dashboard")}
            tooltip={!sidebarOpen ? "Dashboard" : undefined}
            tooltipOptions={{ position: "right", event: "both" }}
          >
            <Image
              src="/sidebar/home_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${
                !sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
            >
              Dashboard
            </div>
          </Button>
          <div
            className={`link_group_title ${
              !sidebarOpen ? "sidebar_collapse_fade" : ""
            }`}
          >
            Process Digital Twin
          </div>
          <Button
            className={`sidebar_navlink ${
              router.pathname === "/asset-overview" ? "is_active" : ""
            }`}
            tooltip={!sidebarOpen ? "Process Data Twin" : undefined}
            tooltipOptions={{ position: "right", event: "both" }}
            onClick={() => handleRoute("asset-overview")}
          >
            <Image
              src="/sidebar/digital_twin_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${
                !sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
            >
              Process Data Twin
            </div>
          </Button>
          <Button
            className={`sidebar_navlink ${
              router.pathname === "/ui-overview" ? "is_active" : ""
            }`}
            onClick={() => handleRoute("ui-overview")}
            tooltip={!sidebarOpen ? "Digital Product Pass" : undefined}
            tooltipOptions={{ position: "right", event: "both" }}
          >
            <Image
              src="/sidebar/assets_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${
                !sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
            >
              Digital Product Pass
            </div>
          </Button>
          <div
            className={`link_group_title ${
              !sidebarOpen ? "sidebar_collapse_fade" : ""
            }`}
          >
            Data Room
          </div>
          <Button
            className="sidebar_navlink"
            disabled
            // onClick={() => handleRoute("passcreator")}
          >
            <Image
              src="/sidebar/asset_series_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${
                !sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
            >
              Room Access
            </div>
          </Button>
          <Button
            className="sidebar_navlink"
            disabled
            // onClick={() => handleRoute("passcreator")}
          >
            <Image
              src="/sidebar/dataroom_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${
                !sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
            >
              Data Room
            </div>
          </Button>
          <Button
            className="sidebar_navlink"
            disabled
            // onClick={() => handleRoute("passcreator")}
          >
            <Image
              src="/sidebar/dataroom_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${
                !sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
            >
              Data Room
            </div>
          </Button>
          {sidebarOpen && (
            <div className="pass_quota_container">
              <h3>Product Pass Quota</h3>

              <div className="progress_bar_container">
                <div
                  className="progress_bar_fill"
                  style={{
                    width: `50%`,
                  }}
                ></div>
              </div>
              <p className="progress_value">
                Quota remaining:{" "}
                9159
              </p>
              <p className="progress_value" style={{marginTop: "4px"}}>Total quota: 10,000</p>

              <br />
              
    

              <Button disabled className="upgrade_text" style={{color: "#333333"}}>
                Upgrade Plan
              </Button>
            </div>
          )}

          <Button
            tooltip={!sidebarOpen ? "Help Center (Coming Soon)" : "Coming Soon"}
            tooltipOptions={{ position: "right", event: "both", className: sidebarOpen ? "-ml-7" : "" }}
            className={`sidebar_navlink ${
              router.pathname === "/help-center" ? "is_active" : ""
            }`}
            // onClick={() => handleRoute("help-center")}
          
          >
            <Image
              src="/sidebar/help_center_icon.svg"
              width={18}
              height={18}
              alt="help_center_icon"
            />
            <div
              className={`sidebar_navlink_text ${
                !sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
              style={{ color: "#95989A" }}            >
              Help Center
            </div>
          </Button>
          <Button
            tooltip={!sidebarOpen ? "Settings (Coming Soon)" : "Coming Soon"}
            tooltipOptions={{ position: "right", event: "both" , className: sidebarOpen ? "-ml-7" : ""}}
            className="sidebar_navlink"
            // onClick={() => setVisible(true)}
          >
            <Image
              src="/sidebar/settings_icon.svg"
              width={18}
              height={18}
              alt="settings_icon"
            />
            <div
              className={`sidebar_navlink_text ${
                !sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
              style={{ color: "#95989A" }}>
              Settings
            </div>
          </Button>

          {visible && (
            <SettingsDialog visible={visible} setVisible={setVisible} />
          )}
        </div>
      </div>
    </div>
  );
}
export default Sidebar;
