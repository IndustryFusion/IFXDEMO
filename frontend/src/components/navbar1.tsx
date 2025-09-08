import { useRouter } from "next/router";
import { useEffect, useState } from "react";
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

    const routeMap: { [key: string]: string } = {
        "/dashboard": t("sidebar.dashboard"),
        "/asset-series": "Product Models",
        "/asset-series-details": "Product Model Details",
        "/asset-overview": "Products Overview",
        "/asset/create/create-asset": "Create Product",
        "/asset/edit": "Edit Product",
        "/asset/edit/generatePdt": "Generate PDT",
        "/model-object/edit": "Edit Product Model",
        "/model-object/edit/generatePdt": "Generate Model PDT",
        "/model-object/product-model-view": "Product Model View",
        "/model-object/pdt-model": "Create Digital Twin",
        "/help-center": t("sidebar.helpCenter"),
        "/issue-tickets": "Issue Tickets",
    };


    const fetchCompanyDetails = async (
        companyIfricId: string
    ) => {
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

        const { asPath } = router;
        const pathWithoutQuery = asPath.split("?")[0];
        const segments = pathWithoutQuery.split("/").filter(Boolean);

        const breadcrumbs: MenuItem[] = [];
        if (segments[0] === "asset-series-details") {
            breadcrumbs.push({
                label: routeMap["/asset-series-details"],
                template: (item) => <Link href="/asset-series">Product Models</Link>,
            });
            breadcrumbs.push({
                label: routeMap["/asset-series-details"],
            });
            if (segments[1]) {
                breadcrumbs.push({
                    label: decodeURIComponent(segments[1]),
                });
            }

            setBreadcrumbItems(breadcrumbs);
            setPageTitle(decodeURIComponent(routeMap["/asset-series-details"]));
            return;
        }
        else if (segments[0] === "agreements"){
            breadcrumbs.push({
                label: routeMap["/agreements"],
                template: (item) => <Link href="/agreements">{item.label}</Link>,
            });
            if (router.query.filter) {
                breadcrumbs.push({
                  label: t(`sidebar.${decodeURIComponent(router.query.filter as string).toLowerCase().replace(/\s+/g, "_")}`),
                });
              }else{
                breadcrumbs.push({
                    label: t("sidebar.all")
                  });
              }
            setBreadcrumbItems(breadcrumbs);
            setPageTitle(decodeURIComponent(routeMap["/agreements"]));
            return;
        } else if (segments[0] === "model-object" && segments[1] === "edit"){
            breadcrumbs.push({
                label: routeMap["/asset-series"],
                template: (item) => <Link href="/asset-series">{item.label}</Link>,
            });

            if(asPath.includes("generate-pdt")) {
                breadcrumbs.push({
                    label: routeMap["/asset/edit/generatePdt"]
                });
                setPageTitle(decodeURIComponent(routeMap["/model-object/edit/generatePdt"]));
            } else {
                breadcrumbs.push({
                    label: routeMap["/model-object/edit"]
                });
                setPageTitle(decodeURIComponent(routeMap["/model-object/edit"]));
            }
            
            breadcrumbs.push({
                label: decodeURIComponent(segments[2])
            });
            setBreadcrumbItems(breadcrumbs);
            return;
        } else if (segments[0] === "model-object" && segments[1] === "product-model-view"){
            breadcrumbs.push({
                label: routeMap["/asset-series"],
                template: (item) => <Link href="/asset-series">{item.label}</Link>,
            });
            breadcrumbs.push({
                label: routeMap["/model-object/product-model-view"]
            });
            breadcrumbs.push({
                label: decodeURIComponent(router.query.value as string),
              });
            setBreadcrumbItems(breadcrumbs);
            setPageTitle(decodeURIComponent(routeMap["/model-object/product-model-view"]));
            return;
        }
        else if (segments[0] === "model-object" && segments[1] === "pdt-model"){
            breadcrumbs.push({
                label: routeMap["/asset-series"],
                template: (item) => <Link href="/asset-series">{item.label}</Link>,
            });
            breadcrumbs.push({
                label: routeMap["/model-object/pdt-model"]
            });
            setBreadcrumbItems(breadcrumbs);
            setPageTitle(decodeURIComponent(routeMap["/model-object/pdt-model"]));
            return;
        }
        else if (segments[0] === "asset" && segments[1] === "create"){
            breadcrumbs.push({
                label: routeMap["/asset-overview"],
                template: (item) => <Link href="/asset-overview">{item.label}</Link>,
            });
            breadcrumbs.push({
                label: routeMap["/asset/create/create-asset"]
            });
            setBreadcrumbItems(breadcrumbs);
            setPageTitle(decodeURIComponent(routeMap["/asset/create/create-asset"]));
            return;
        }
        else if (segments[0] === "asset" && segments[1] === "edit"){
            breadcrumbs.push({
                label: routeMap["/asset-overview"],
                template: (item) => <Link href="/asset-overview">{item.label}</Link>,
            });
            if(asPath.includes("generate-pdt")) {
                breadcrumbs.push({
                    label: routeMap["/asset/edit/generatePdt"]
                });
                setPageTitle(decodeURIComponent(routeMap["/asset/edit/generatePdt"]));
            } else {
                breadcrumbs.push({
                    label: routeMap["/asset/edit"]
                });
                setPageTitle(decodeURIComponent(routeMap["/asset/edit"]));
            }
            
            setBreadcrumbItems(breadcrumbs);
            return;
        }

        // Generic handling
        let accumulatedPath = "";
        for (let i = 0; i < segments.length; i++) {
            accumulatedPath += "/" + segments[i];
            const label = routeMap[accumulatedPath];

            if (label) {
                const isLast = i === segments.length - 1;
                breadcrumbs.push({
                    label,
                    ...(isLast
                        ? {}
                        : {
                            template: (item) => <Link href={accumulatedPath}>{item.label}</Link>,
                        }),
                });
            }
        }

        setBreadcrumbItems(breadcrumbs);
        setPageTitle(breadcrumbs[breadcrumbs.length - 1]?.label || "");
    }, [router.asPath, router.isReady]);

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
