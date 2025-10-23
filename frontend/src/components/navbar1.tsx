import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { BreadCrumb } from "primereact/breadcrumb";
import { MenuItem } from "primereact/menuitem";
import Link from "next/link";
import { useToast } from "@/hooks/useToast";
import IfricIdBadge from "./dashboard/ifricid-badge";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import "../styles/horizontal-navbar.css";
import { getUserDetails } from "@/utility/setting";
import { getCompanyDetailsById } from "@/utility/auth";
import { getAccessGroup } from "@/utility/indexed-db";
import { useTranslation } from "next-i18next";
import axios from "axios";
import { Button } from "primereact/button";
import SettingsDialog from "./settings/settings-dialog";
import ProfileMenu from "./profile-menu";
import Image from "next/image";

type UserData = {
    company_verified?: string;
    user_name: string;
    company_id: string;
    company_name: string;
    user_image: string
    verificationMessage?: string;
};

export default function NavigationBar() {
    const router = useRouter();
    const toast = useToast();
    const userInfo = useSelector((state: RootState) => state.dashboardSlice);
    const [userData, setUserData] = useState<UserData>(userInfo);
    const [verifyCompany, setVerifyCompany] = useState(false);

    const [breadcrumbItems, setBreadcrumbItems] = useState<MenuItem[]>([]);
    const [pageTitle, setPageTitle] = useState("");
    const { t } = useTranslation("navigation");
    const [buyPlans, setBuyPlans] = useState(false);
    const [dropdownVisible, setDropdownVisible] = useState(false);
    const [assetID, setAssetID] = useState("")
    const prevPathRef = useRef<string | null>(null);
    const PREV_PATH_KEY = "prevPath"; // to also persist in sessionStorage



    const routeMap: { [key: string]: string } = {
        "/dashboard": t("sidebar.dashboard"),
        "/asset-series": "Product Models",
        "/asset-series-details": "Product Model Details",
        "/asset-overview": "Products Overview",
        "/asset/create/create-asset": "Create Product",
        "/asset/edit": "Edit Product",
        "/asset/view": "PDT Product View",
        "/asset/create/": "Create PDT",
        "/asset/edit/generatePdt": "Generate PDT",
        "/model-object/edit": "Edit Product Model",
        "/model-object/edit/generatePdt": "Generate Model PDT",
        "/model-object/product-model-view": "Product Model View",
        "/model-object/pdt-model": "Create Digital Twin",
        "/help-center": t("sidebar.helpCenter"),
        "/issue-tickets": "Issue Tickets",
        "/buy-components": "Buy Components",
        "/integration-guide": "Integration Guide",
    };
 
    const home = {
        icon: "pi pi-home",
        template: () => (
            <Link href="/dashboard">
                <Image
                    src="/sidebar/home_icon.svg"
                    alt="Home"
                    width={18}
                    height={18}
                    style={{ cursor: "pointer" }}
                />
            </Link>
        ),
    };

    // --- Create a MenuItem for breadcrumb ---
    const createBreadcrumb = (label: string, url: string): MenuItem => ({
        label,
        url,
        template: (item: MenuItem) => (
            <span
                style={{ cursor: "pointer" }}
                onClick={() => router.push(item.url ?? "/")}
            >
                {item.label}
            </span>
        ),
    });

    const handleCrumb = (label: string, url: string, isMainPage = false) => {
        const crumb = createBreadcrumb(label, url);

        let storedBreadcrumbs: { label: string; url?: string }[] = [];
        if (!isMainPage) {
            const existing = localStorage.getItem("BreadCrumbVar");
            if (existing) storedBreadcrumbs = JSON.parse(existing);
        }

        if (isMainPage) {
            storedBreadcrumbs = [{ label, url }];
        } else {
            const alreadyExists = storedBreadcrumbs.some(b => b.url === crumb.url);
            if (!alreadyExists) storedBreadcrumbs.push({ label, url });
        }
        localStorage.setItem("BreadCrumbVar", JSON.stringify(storedBreadcrumbs));
        setBreadcrumbItems(storedBreadcrumbs.map(b => createBreadcrumb(b.label, b.url!)));
    };

     const fetchCompanyDetails = async (companyIfricId: string) => {
        try {
            const response = await getCompanyDetailsById(companyIfricId);
            if (response?.data?.[0]) {

                const companyData = response.data[0];

                switch (companyData.company_verified) {
                    case 'new':
                        return {
                            ...companyData,
                            verificationMessage: <span>
                                {t("navbar.provideNecessaryDocument")}{" "}
                                <span
                                    style={{ color: 'blue', cursor: 'pointer' }}
                                    onClick={() => setVerifyCompany(true)}
                                >
                                    {t("navbar.here")}
                                </span>{" "}
                                {t("navbar.toVerifyCompany")}
                            </span>
                        };
                    case 'unverified':
                        return {
                            ...companyData,
                            verificationMessage: t("navbar.unverified")
                        };
                    default:
                        return companyData;
                }
            }

            if (response && response.data && Array.isArray(response.data) && response.data.length > 0) {
                return response.data[0];
            } else {
                return {};
            }
        } catch (error) {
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
                    detail: "Failed to fetch company details",
                });
            }
            return {};
        }
    };

    const fetchUserData = async () => {
        try {
            const data = await getAccessGroup();
            if (data) {
                const initialUserData: UserData = {
                    user_name: data.user_name,
                    company_id: data.company_ifric_id,
                    company_name: "",
                    user_image: ""
                };

                setUserData(initialUserData);

                // Fetch company details
                const companyDetails = await fetchCompanyDetails(data.company_ifric_id);

                const dataToSend = {
                    user_email: companyDetails.email,
                    company_ifric_id: companyDetails.company_ifric_id,
                };

                // Fetch user data
                const response = await getUserDetails(dataToSend);

                if (Object.keys(companyDetails).length) {
                    setUserData((prevState) => {
                        const newState = {
                            ...prevState!,
                            company_name: companyDetails.company_name,
                            user_image: response?.data[0].user_image ? response?.data[0].user_image : "",
                            verificationMessage: companyDetails.verificationMessage
                        };

                        return newState;
                    });
                }
            }
        } catch (error) {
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
                    detail: "Failed to fetch user data",
                });
            }
        }
    };

    useEffect(() => {
        fetchUserData();
    }, [userInfo]);

    useEffect(() => {
        if (!router.isReady) return;
        const pathWithoutQuery = router.asPath.split("?")[0];
        const query = router.query;
        let modelName = "";
        let title = Object.keys(routeMap).find(key => pathWithoutQuery.startsWith(key))
            ? routeMap[Object.keys(routeMap).find(key => pathWithoutQuery.startsWith(key))!]
            : decodeURIComponent(pathWithoutQuery.split("/").filter(Boolean).pop() || "");

        const mainPages = ["/dashboard", "/asset-series", "/asset-overview"];
        const isMainPage = mainPages.some(page => pathWithoutQuery.startsWith(page));
        const prevPath =
            prevPathRef.current ??
            (typeof window !== "undefined" ? sessionStorage.getItem(PREV_PATH_KEY) : null);

        switch (true) {
            case pathWithoutQuery.startsWith("/dashboard"):
                handleCrumb(title, pathWithoutQuery, true);
                break;

            case pathWithoutQuery.startsWith("/asset-series") && pathWithoutQuery === "/asset-series":
                handleCrumb(title, pathWithoutQuery, true);
                break;

            case pathWithoutQuery.startsWith("/asset-series-details"):
                modelName = decodeURIComponent(pathWithoutQuery.split("/").pop() || "Details");
                handleCrumb(routeMap["/asset-series"] || "Product Models", "/asset-series", true);
                handleCrumb(modelName, pathWithoutQuery);
                title = routeMap["/asset-series-details"] || "Product Model Details";
                break;

            case pathWithoutQuery.startsWith("/asset-overview"):
                handleCrumb(title, pathWithoutQuery, true);
                break;

            case pathWithoutQuery === "/model-object/product-model-view":
                modelName = (query.value as string) || "Model";
                handleCrumb(routeMap["/asset-series"] || "Product Models", "/asset-series", true);
                handleCrumb(routeMap["/asset-series-details"] || "Product Model Details", `/asset-series-details/${modelName}`);
                handleCrumb(routeMap[pathWithoutQuery] || "Product Model View", pathWithoutQuery);
                title = routeMap[pathWithoutQuery] || "Product Model View";
                break;

            case pathWithoutQuery.startsWith("/model-object/pdt-model"):
                handleCrumb(routeMap[pathWithoutQuery] || "Create Digital Twin", pathWithoutQuery);
                break;

            case pathWithoutQuery.startsWith("/model-object/edit/"): {
                const modelName = decodeURIComponent(pathWithoutQuery.split("/").pop() || "Model");
                handleCrumb(routeMap["/asset-series"] || "Product Models", "/asset-series", true);

                if (query.source === "generate-pdt") {
                    handleCrumb(routeMap["/model-object/edit/generatePdt"] || "Generate PDT", "/model-object/edit/generatePdt");
                    handleCrumb(modelName, pathWithoutQuery);
                    title = "Generate Model PDT";
                } else {
                    if (prevPath?.startsWith("/asset-series") || prevPath?.startsWith("/model-object")) {
                        handleCrumb(routeMap["/asset-series"] || "Product Models", "/asset-series", true);
                    } else {
                        handleCrumb(routeMap["/asset-overview"] || "Products", "/asset-overview", true);
                    }
                    handleCrumb(routeMap["/asset/view"] || "PDT Product View", `/asset/view/${assetID}?type=product`);
                    handleCrumb("Edit Product Model", pathWithoutQuery);
                    title = "Edit Product Model";

                }
                break;
            }
            case pathWithoutQuery.startsWith("/asset/create"):
                handleCrumb(routeMap[pathWithoutQuery] || "Create Product", pathWithoutQuery);
                break;
            case pathWithoutQuery.startsWith("/asset/edit/"):
                handleCrumb(routeMap["/asset-overview"] || "Products", "/asset-overview", true);
                if (query.source === "generate-pdt") {
                    handleCrumb(routeMap["/asset/edit/generatePdt"] || "Generate PDT", "/asset/edit/generatePdt");
                    title = routeMap["/asset/edit/generatePdt"] || "Generate PDT";
                } else {
                    handleCrumb(routeMap["/asset/edit"] || "Edit Product", "/asset/edit");
                    title = routeMap["/asset/edit"] || "Edit Product";
                }
                break;

            case pathWithoutQuery.startsWith("/asset/view"): {
                const segments = pathWithoutQuery.split("/").filter(Boolean);
                const assetId = segments.length > 2 ? decodeURIComponent(segments[2]) : "";
                modelName = (query.value as string) || "Model";
                if (assetId) {
                    setAssetID(assetId);
                    if (prevPath?.startsWith("/asset-series") || prevPath?.startsWith("/model-object")) {
                        handleCrumb(routeMap["/asset-series"] || "Product Models", "/asset-series", true);
                    } else {
                        handleCrumb(routeMap["/asset-overview"] || "Products", "/asset-overview", true);
                    }
                    handleCrumb(routeMap["/asset/view"] || "PDT Product View", "/asset/view");
                    title = routeMap["/asset/view"] || "PDT Product View";
                } else {
                    handleCrumb(routeMap["/asset/view"] || "PDT Product View", pathWithoutQuery);
                    title = routeMap["/asset/view"] || "PDT Product View";
                }
                break;
            }

            default:
                const fallbackSegments = pathWithoutQuery.split("/").filter(Boolean);
                fallbackSegments.forEach((seg, idx) => {
                    const url = "/" + fallbackSegments.slice(0, idx + 1).join("/");
                    handleCrumb(decodeURIComponent(seg), url);
                });
                break;
        }
        prevPathRef.current = pathWithoutQuery;
        if (typeof window !== "undefined") {
            sessionStorage.setItem(PREV_PATH_KEY, pathWithoutQuery);
        }

        setPageTitle(title);
    }, [router.asPath, router.isReady]);

    const handleLocalization = async (lang: string) => {
        await router.push(router.asPath, undefined, { locale: lang });
        setDropdownVisible(false);
    };

    const handleStartTour = () => {

    };


    return (
        <div className="navigation-bar">
            <div>
                {pageTitle && <h2 className="nav-header">{pageTitle}</h2>}
                {router.pathname !== "/dashboard" ?
                    <BreadCrumb model={breadcrumbItems} home={home} className="nav-breadcrumb" />
                    :
                    <IfricIdBadge ifricId={userData?.company_id} />
                }
            </div>
            <div className="flex gap-3 nav-items">
                <Button
                    className="nav_icon_button"
                    onClick={() => setBuyPlans(true)}
                    tooltip={t("navbar.managePlan")}
                    tooltipOptions={{ event: 'hover', position: 'bottom', className: 'navbar_tooltip' }}
                >
                    <img
                        src="/dashboard-collapse/manage_plans_icon.svg"
                        alt="tag-icon"
                        className="qr_nav_icon"
                    />
                </Button>

                <Button
                    className="nav_icon_button"
                    onClick={handleStartTour}
                    tooltip={t("navbar.enableGuideMode")}
                    tooltipOptions={{ event: 'hover', position: 'bottom', className: 'navbar_tooltip' }}
                >
                    <img
                        src="/dashboard-collapse/help_icon.svg"
                        alt="info-icon"
                        className="qr_nav_icon"
                    />
                </Button>
                <Button
                    className="nav_icon_button"
                    onClick={() => router.push("/issue-tickets")}
                    tooltip={t("navbar.issueTickets")}
                    tooltipOptions={{ event: 'hover', position: 'bottom', className: 'navbar_tooltip' }}
                >
                    <img
                        src="/dashboard-collapse/chat_icon.svg"
                        alt="notification-icon"
                    />
                </Button>
                <div className="auth_localization_wrapper"
                    onMouseLeave={() => setDropdownVisible(false)}>
                    <div className="nav_localization_widget">
                        <Button className="nav_icon_button" onClick={() => setDropdownVisible(!dropdownVisible)}
                            tooltip={!dropdownVisible ? t("navbar.switchLanguage") : undefined}
                            tooltipOptions={{ event: 'hover', position: 'bottom', className: 'navbar_tooltip' }}
                        >
                            <img src="/dashboard-collapse/globe_icon.svg" alt="Localization" height={23} width={23} />
                            {/* <img src="/down_arrow_small.svg" alt="Localization" height={23} width={23} className={`nav_localization_arrow ${dropdownVisible ? 'current' : ''}`} /> */}
                        </Button>
                        <nav style={{ marginLeft: '-12px' }} className={`nav_localization_panel ${dropdownVisible ? 'current' : ''}`}>
                            <button
                                className={`nav_localization_btn ${router.locale === 'en' ? 'current' : ''}`}
                                onClick={() => handleLocalization('en')}>
                                English
                            </button>
                            <button
                                className={`nav_localization_btn ${router.locale === 'de' ? 'current' : ''}`}
                                onClick={() => handleLocalization('de')}>
                                Deutsch
                            </button>
                        </nav>
                    </div>
                </div>
                <ProfileMenu />
            </div>
            {verifyCompany &&
                <SettingsDialog
                    visible={verifyCompany}
                    setVisible={setVerifyCompany}
                    verifyCompany={verifyCompany}
                />
            }
            {buyPlans &&
                <SettingsDialog
                    visible={buyPlans}
                    setVisible={setBuyPlans}
                    buyPlans={buyPlans}

                />
            }
        </div>
    );
}
