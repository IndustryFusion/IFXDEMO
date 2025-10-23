import { Dispatch, SetStateAction, useEffect, useState, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { fetchAssetsRedux } from "../redux/asset/assetsSlice";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "primereact/button";
import { AppDispatch, RootState } from "@/redux/store";
import SettingsDialog from "./settings/settings-dialog";
import "../styles/sidebar1.css";
import { getAccessGroup } from "@/utility/indexed-db";
//import { getSubDppAccessByIfricId } from "@/utility/auth";
import axios from "axios";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import { Panel } from "primereact/panel";
import { useToast } from "@/hooks/useToast";
import { getSidebarState, setSidebarState } from "@/utility/sidebar-utils";

// interface SideBarProps {
//   isOpen: boolean;
//   setIsOpen: Dispatch<SetStateAction<boolean>>;
// }

function Sidebar() {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [visible, setVisible] = useState(false);
  const [baseStorage, setBaseStorage] = useState<number | null>(null);
  const [addonStorage, setAddonStorage] = useState<number | null>(null);
  const [baseProductCert, setBaseProductCert] = useState<number | null>(null);
  const [addonProductCert, setAddonProductCert] = useState<number | null>(null);
  const [productModel, setProductModel] = useState<number | null>(null);

  const [baseStorageLimit, setBaseStorageLimit] = useState<number | null>(null);
  const [addonStorageLimit, setAddonStorageLimit] = useState<number | null>(null);
  const [baseProductCertLimit, setBaseProductCertLimit] = useState<number | null>(null);
  const [addonProductCertLimit, setAddonProductCertLimit] = useState<number | null>(null);
  const [productModelLimit, setProductModelLimit] = useState<number | null>(null);
  const [totalStorageLimit, setTotalStorageLimit] = useState<number | null>(null);
  const [totalStorageRemaining, setTotalStorageRemaining] = useState<number | null>(null);
  const [totalProductCertificatesLimit, setTotalProductCertificatesLimit] = useState<number | null>(null);
  const [totalProductCertificatesRemaining, setTotalProductCertificatesRemaining] = useState<number | null>(null);
  const toast = useToast();
  const { t } = useTranslation("navigation");
  const [showPlans, setShowPlans] = useState<boolean>(false);
  const [buyPlans, setBuyPlans] = useState<boolean>(false);
  const environment = process.env.NEXT_PUBLIC_ENVIRONMENT;
  const [activeMenu, setActiveMenu] = useState<string>("");

  useEffect(() => {

    try {
      // const checkSubDppAccess = async () => {
      //   const data = await getAccessGroup();
      //   if (data) {
      //     const company_ifric_id = data.company_ifric_id
      //     const result = await getSubDppAccessByIfricId(company_ifric_id);
      //     setBaseStorage(result?.data.dpp_base_storage_remaining);
      //     setAddonProductCert(result?.data.product_cert_addon_remaining);
      //     setBaseProductCert(result?.data.product_cert_base_remaining);
      //     setProductModel(result?.data.asset_series_base_remaining);
      //     setAddonStorage(result?.data.addon_storage_remaining);

      //     setBaseStorageLimit(result?.data.dpp_base_storage_limit);
      //     setAddonProductCertLimit(result?.data.product_cert_addon_limit);
      //     setBaseProductCertLimit(result?.data.product_cert_base_limit);
      //     setProductModelLimit(result?.data.asset_series_base_limit);
      //     setAddonStorageLimit(result?.data.addon_storage_limit);

      //     setTotalStorageLimit((result?.data.dpp_base_storage_limit ?? 0) + (result?.data.addon_storage_limit ?? 0));
      //     setTotalStorageRemaining((result?.data.dpp_base_storage_remaining ?? 0) + (result?.data.addon_storage_remaining ?? 0));
      //     setTotalProductCertificatesLimit((result?.data.product_cert_base_limit ?? 0) + (result?.data.product_cert_addon_limit ?? 0));
      //     setTotalProductCertificatesRemaining((result?.data.product_cert_base_remaining ?? 0) + (result?.data.product_cert_addon_remaining ?? 0));
      //   };
      // };

      // checkSubDppAccess();
    }
    catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response?.data.message,
      });
      } else {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: "Failed to fetch data from IndexedDB",
      });
      }
    }
  }, []); // Empty dependency array ensures this runs once on mount
useEffect(() => {
  const entryPoint = localStorage.getItem("EntryPointVar");

  // immediate dashboard highlight when path is dashboard
  if (router.pathname.startsWith("/dashboard")) {
    setActiveMenu("dashboard");
    return;
  }

  if (entryPoint === "asset-overview") {
    setActiveMenu("asset-overview");
  } else {
    // default to asset-series for everything else (including model-object / asset)
    setActiveMenu("asset-series");
  }
}, [router.asPath]); // run when route changes

  useEffect(() => {
    getSidebarState().then((state) => {
      if (state === "collapsed") {
        setSidebarOpen(false);
      }
    });
  }, []);

  function handleSidebarClose() {
    setSidebarOpen(false);
    setSidebarState("collapsed");
  }
  function handleSidebarOpen() {
    setSidebarOpen(true);
    setSidebarState("expanded");
  }
  function handleRoute(value: string) {
  // set EntryPointVar proactively for instant sidebar + breadcrumb alignment
  if (value === "dashboard") {
    localStorage.setItem("EntryPointVar", "dashboard");
  } else if (value === "asset-overview") {
    localStorage.setItem("EntryPointVar", "asset-overview");
  } else if (value === "asset-series") {
    localStorage.setItem("EntryPointVar", "asset-series");
  }

  router.push(`/${value}`);
}

  const plansHeader = (options: any) => {
    return (
      <button className="sidebar_plans_panel_header" onClick={options.onTogglerClick}>
        <h3>{t("sidebar.usageSummary")}</h3>
        <Image
          src="/sidebar/arrow_down.svg"
          width={18}
          height={18}
          alt="down arrow"
          className={options.collapsed ? 'rotate-180' : 'rotate-0'} // Optional for arrow rotation
        />
      </button>
    );
  };

  useEffect(() => {
    if (!visible) {
      setBuyPlans(false);
    }
  }, [visible]);

  const handleIFNavigation = () =>{
    const env = process.env.NEXT_PUBLIC_ENVIRONMENT;
    console.log("env", env)
    if(env === "dev"){
      router.push("https://dev-platform.industry-fusion.com/")
    }
    else if(env === "local"){
      router.push("http://localhost:3003/")
    }
    else {
      router.push("https://platform.industry-fusion.com/")
    }
  }


  return (
    <div
      className={`sidebar_wrapper ${!sidebarOpen ? "collapse" : ""}`}
    //onClick={handleSidebarOpen}
    //onMouseEnter={handleSidebarOpen}
    >
      <Toast ref={toast} />
      <div className="sidebar_header">
        <div className="sidebar_logo_wrapper">
          <img
            src="/sidebar/logo_expanded.svg"
            width={173}
            height={45}
            alt="PDT Manager logo"
            onClick={() => handleRoute("dashboard")}
            style={{ cursor: "pointer" }}
            className="sidebar_logo"
          ></img>
        </div>
        {!sidebarOpen && (
          <img
            src="/sidebar/sidebar_expand_icon.svg"
            width={14}
            height={14}
            alt="expand_icon"
            onClick={handleSidebarOpen}
            className="sidebar_open"
          ></img>
        )}
        {sidebarOpen && (
          <img
            src="/sidebar/sidebar_collapse_icon.svg"
            width={14}
            height={14}
            alt="collapse_icon"
            onClick={handleSidebarClose}
            className="sidebar_open"
          ></img>
        )}
      </div>
      <div className="sidebar_content">
        <div className="sidebar_link_wrapper">
          <Button
            className={`sidebar_navlink ${activeMenu === "dashboard" ? "is_active" : ""}`}
            onClick={() => handleRoute("dashboard")}
            tooltip={!sidebarOpen ? t("sidebar.dashboard") : undefined}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
          >
            <img
              src="/sidebar/dashboard_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.dashboard")}
            </div>
          </Button>
          <div
            className={`link_group_title ${!sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
          >
            {t("sidebar.digitalProductPass")}
          </div>
          <Button
            className={`sidebar_navlink ${activeMenu === "asset-series" ? "is_active" : ""}`}
            tooltip={!sidebarOpen ? t("sidebar.assetModel") : undefined}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
            onClick={() => handleRoute("asset-series")}
          >
            <img
              src="/sidebar/asset_series_icon.svg"
              width={18}
              height={18}
              alt="asset-series_icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.assetModel")}
            </div>
          </Button>
          <Button
            className={`sidebar_navlink ${activeMenu === "asset-overview" ? "is_active" : ""}`}
            onClick={() => handleRoute("asset-overview")}
            tooltip={!sidebarOpen ? t("sidebar.assets") : undefined}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
          >
            <img
              src="/sidebar/assets_icon.svg"
              width={18}
              height={18}
              alt="asset_icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.assets")}
            </div>
            <div className="pdt_sidebar_badge"><div>PDT</div></div>
          </Button>
          <div
            className={`link_group_title ${!sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
          >
           {t("sidebar.ifx")}
          </div>
          <Button
            className={`sidebar_navlink ${activeMenu === "buy-components" ? "is_active" : ""}`}
            onClick={() => handleRoute("buy-components")}
            tooltip={!sidebarOpen ? t("sidebar.buy_components") : undefined }
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
          >
            <img
              src="/sidebar/ifx_monochrome_icon.svg"
              width={18}
              height={18}
              alt="Buy Components Icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.buy_components")}
            </div>
          </Button>
          <Button
            className="sidebar_navlink"
            onClick={() => handleRoute("integration-guide")}
            tooltip={!sidebarOpen ? t("sidebar.integration_guide") : undefined }
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
          >
            <img
              src="/sidebar/integration_guide_icon.svg"
              width={18}
              height={18}
              alt="Integration Guide Icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.integration_guide")}
            </div>
          </Button>
          <Button
            className="sidebar_navlink"
            tooltip={t("sidebar.comingSoon")}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
          >
            <img
              src="/sidebar/app_development_icon.svg"
              width={18}
              height={18}
              alt="Buy Components Icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.app_development")}
            </div>
          </Button>
          <Button
            className={`sidebar_navlink if_button ${!sidebarOpen ? 'mini_version' : ''}`}
            tooltip={!sidebarOpen ? t("sidebar.back_to_if") : undefined}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
            onClick={()=>handleIFNavigation()}
          >
            <img
              src="/sidebar/if_logo.svg"
              width={40}
              height={40}
              alt="Buy Components Icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
            {t("sidebar.if")}
            </div>
            <img
              src="/sidebar/back_arrow_icon.svg"
              width={18}
              height={18}
              alt="Back arrow"
              style={{marginLeft: 'auto'}}
            />
          </Button>
          {/* <Button
            className={`sidebar_navlink ${router.pathname === "/batches" ? "is_active" : ""
              }`}
            onClick={() => router.push("/batches")}
            tooltip={!sidebarOpen ? (environment === "production" ? t("sidebar.comingSoon") : t("sidebar.batches")) : undefined}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip", showOnDisabled: true }}
            disabled={environment === "production" ? true : false}
          >
            <img
              src="/sidebar/batches_icon.svg"
              width={18}
              height={18}
              alt="batches_icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.batches")}
            </div>
          </Button> */}

          {/* <Button
            className={`sidebar_navlink ${
              router.pathname.startsWith("/digital-pass-creator")
                ? "is_active"
                : ""
            }`}
            tooltip={!sidebarOpen ? t("sidebar.passCreator") : undefined}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
            onClick={() =>
              handleRoute("digital-pass-creator/qr-code-generator/create")
            }
          >
            <img
              src="/sidebar/passcreator_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${
                !sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
            >
              {t("sidebar.passCreator")}
            </div>
          </Button> */}
          {/* <div
            className={`link_group_title ${!sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
          >
            Certification
          </div>
          <Button
            className={`sidebar_navlink ${router.pathname === "/certificates" ? "is_active" : ""
              }`}
            tooltip={!sidebarOpen ? t("sidebar.certificates") : undefined}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
            onClick={() => handleRoute("certificates")}
          >
            <img
              src="/sidebar/certificate_icon.svg"
              width={18}
              height={18}
              alt="certificate_icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.certificates")}
            </div>
          </Button>
          <div
            className={`link_group_title ${!sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
          >
            {t("sidebar.pdt")}
          </div>
          <Button
            className="sidebar_navlink"
            // onClick={() => handleRoute("passcreator")}
            tooltip={!sidebarOpen ? t("sidebar.ifx") : undefined}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
          >
            <img
              src="/sidebar/ifx_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.ifx")}
            </div>
          </Button>
          <Button
            className="sidebar_navlink"
            // onClick={() => handleRoute("passcreator")}
            tooltip={!sidebarOpen ? t("sidebar.processTwins") : undefined}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
          >
            <img
              src="/sidebar/dataroom_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.processTwins")}
            </div>
          </Button>
          <div
            className={`link_group_title ${!sidebarOpen ? "sidebar_collapse_fade" : ""
              }`}
          >
            {t("sidebar.controls")}
          </div>
          <Button
            tooltip={!sidebarOpen ? t("sidebar.helpCenter") : undefined}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
            className={`sidebar_navlink ${router.pathname === "/help-center" ? "is_active" : ""
              }`}
            onClick={() => handleRoute("help-center")}
          >
            <img
              src="/sidebar/help_center_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.helpCenter")}
            </div>
          </Button>
          <Button
            tooltip={!sidebarOpen ? t("sidebar.settings") : undefined}
            tooltipOptions={{ position: "right", event: "both", className: "sidebar_tooltip" }}
            className="sidebar_navlink"
            onClick={() => setVisible(true)}
          >
            <img
              src="/sidebar/settings_icon.svg"
              width={18}
              height={18}
              alt="dashboard_icon"
            />
            <div
              className={`sidebar_navlink_text ${!sidebarOpen ? "sidebar_collapse_fade" : ""
                }`}
            >
              {t("sidebar.settings")}
            </div>
          </Button> */}
          {/* {sidebarOpen && (
            <Panel className="sidebar_plans_panel" toggleable headerTemplate={plansHeader} collapsed={!showPlans} onToggle={() => setShowPlans((prev) => !prev)}>
              <div className="pass_quota_container">
                <div className="progress_title_wrapper">
                  <p className="progress_title">
                    {t("sidebar.assetModel")}
                  </p>
                </div>
                <p className="progress_value"><span className="progress_value_number">{productModel !== null ? (productModel).toLocaleString() : 0}</span>{" "}{t("sidebar.of")}{" "}<span className="progress_value_number">{productModelLimit}</span>{" "}{t("sidebar.remaining")}</p>
                <div className="progress_bar_container">
                  <div
                    className="progress_bar_fill"
                    style={{
                      width: `${(productModel !== null && productModelLimit !== null) ? 100 - ((productModel / productModelLimit) * 100) : 0}%`,
                    }}
                  ></div>
                </div>
                <div className="progress_title_wrapper">
                  <p className="progress_title">
                    {t("sidebar.storage")}
                  </p>
                  {totalStorageRemaining && totalStorageLimit && (((totalStorageRemaining / totalStorageLimit) * 100) < 10) && (
                    <div className="plan_limit_attention_group" style={{ gap: '3px' }} onClick={() => { setVisible(true); setBuyPlans(true); }}>
                      <Image src="/attention_icon_red.svg" width={12} height={12} alt="attention icon" />
                      <div style={{ fontSize: '9px', marginBottom: '1px' }}>Upgrade</div>
                    </div>
                  )}
                </div>
                <p className="progress_value">
                  <span className="progress_value_number">{totalStorageRemaining?.toFixed(2)}GB</span>{" "}{t("sidebar.of")}{" "}
                  <span className="progress_value_number">{totalStorageLimit}GB</span>{" "}{t("sidebar.remaining")}</p>
                <div className="progress_bar_container">
                  <div
                    className={`progress_bar_fill ${totalStorageRemaining && totalStorageLimit && (((totalStorageRemaining / totalStorageLimit) * 100) < 10 ? "red" : "")}`}
                    style={{
                      width: `${totalStorageRemaining && totalStorageLimit && (100 - ((totalStorageRemaining / totalStorageLimit) * 100))}%`,
                    }}
                  ></div>
                </div>
                <div className="progress_title_wrapper">
                  <p className="progress_title">
                    {t("sidebar.productCertificates")}
                  </p>
                  {totalProductCertificatesRemaining && totalProductCertificatesLimit && (((totalProductCertificatesRemaining / totalProductCertificatesLimit) * 100) < 10) && (
                    <div className="plan_limit_attention_group" style={{ gap: '3px' }} onClick={() => { setVisible(true); setBuyPlans(true); }}>
                      <Image src="/attention_icon_red.svg" width={12} height={12} alt="attention icon" />
                      <div style={{ fontSize: '9px', marginBottom: '1px' }}>Upgrade</div>
                    </div>
                  )}
                </div>
                <p className="progress_value">
                  <span className="progress_value_number">{totalProductCertificatesRemaining}</span>{" "}{t("sidebar.of")}{" "}
                  <span className="progress_value_number">{totalProductCertificatesLimit}</span>{" "}{t("sidebar.remaining")}
                </p>
                <div className="progress_bar_container">
                  <div
                    className={`progress_bar_fill ${totalProductCertificatesRemaining && totalProductCertificatesLimit && (((totalProductCertificatesRemaining / totalProductCertificatesLimit) * 100) < 10 ? "red" : "")}`}
                    style={{
                      width: `${totalProductCertificatesRemaining && totalProductCertificatesLimit && (100 - ((totalProductCertificatesRemaining / totalProductCertificatesLimit)) * 100)}%`,
                    }}
                  ></div>
                </div>
                <Button className="upgrade_text" onClick={() => { setVisible(true); setBuyPlans(true); }}>
                  {t("sidebar.managePlan")}
                </Button>
              </div>
            </Panel>
          )}
          {visible && (
            <SettingsDialog visible={visible} setVisible={setVisible} buyPlans={buyPlans} />
          )} */}
        </div>
      </div>
    </div>
  );
}
export default Sidebar;
