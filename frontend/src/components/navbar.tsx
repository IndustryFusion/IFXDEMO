import { useTranslation } from "next-i18next";
import dynamic from 'next/dynamic';
const BreadCrumb = dynamic(() => import('primereact/breadcrumb').then(mod => mod.BreadCrumb), { ssr: false });
import "../styles/horizontal-navbar.css";
import "../styles/asset-overview.css";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { getAccessGroup } from "@/utility/indexed-db";
import Link from "next/link";
import { Message } from "primereact/message";
import { Button } from "primereact/button";
import { getCompanyDetailsById } from "@/utility/auth";
import { Toast } from "primereact/toast";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { getUserDetails } from "@/utility/setting";
import ProfileMenu from "./profile-menu";
import axios from "axios";
import { showToast } from "@/utility/toast";
import SettingsDialog from "./settings/settings-dialog";
import { IoHelpBuoySharp } from "react-icons/io5";
import { isArray, isTypedArray } from "lodash";
import { useRefreshContext } from "@/utility/refresh-provider";
import Cookies from "js-cookie";
import { Dialog } from "primereact/dialog";
import PlanLimits from "./dashboard/plan-limits";
import { copyToClipboard } from "@/utility/products-table";

type RouteHistory = {
  current: string;
  previous: string;
  context?: string;
};
type NavbarProps = {
  navHeader?: string;
  previousRoute?: {
    path: string;
    label: string;
  };
};

type UserData = {
  company_verified?: string;
  user_name: string;
  company_id: string;
  company_name: string;
  user_image: string
  verificationMessage?: string;
};

type BreadcrumbItem = {
  label: string;
  url?: string;
  className?: string;
  command?: (event: any) => void;
};

const Navbar: React.FC<NavbarProps> = ({ navHeader, previousRoute }) => {
  const userInfo = useSelector((state: RootState) => state.dashboardSlice);
  const [profileDetail, setProfileDetail] = useState(false);
  const [verifyCompany, setVerifyCompany] = useState(false);
  const [buyPlans, setBuyPlans] = useState(false);
  const router = useRouter();
  const { type, value ,batch_number} = router.query;
  const [userData, setUserData] = useState<UserData>(userInfo);
  const [previousPageRoute, setPreviousPageRoute] = useState<string | null>(
    null
  );
  const toast = useRef<Toast>(null);
  const dispatch = useDispatch();
  const [limitsVisible, setLimitsVisible] = useState(false);

  const { triggerRefresh } = useRefreshContext();
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const { t } = useTranslation("navigation");
  
  const handleLocalization = async (lang: string) => {
      await router.push(router.asPath, undefined, { locale: lang });
      setDropdownVisible(false);
  };

  const formatCompanyId = (id: string) => {
    if (!id) return '';
    const prefix = id.slice(0, 14);
    const lastSeven = id.slice(-7);
    return (
      <span className="formatted-company-id">
        <span className="id-prefix">{prefix}</span>
        <span className="id-dots">........</span>
        <span className="id-suffix">{lastSeven}</span>
      </span>
    );
  };

  const cookieMap: Record<string, any> = {
    'Product Model': 'ifric_asset_series_tour',
    'Produktmodell': 'ifric_asset_series_tour',

    'Products Overview': 'asset_overview_tour',
    'Produkte Übersicht': 'asset_overview_tour',

    'Product Model Details': 'ifric_asset_series_tour_by_product_name',
    'Produktmodell Details': 'ifric_asset_series_tour_by_product_name',

    'Create Product': ['create_asset_batch_tour', 'create_asset_tour'],
    'Produkt erstellen': ['create_asset_batch_tour', 'create_asset_tour'],
    
    'empty': 'dashboard',
    'leer': 'dashboard',

    'Help Center': 'help-center-tour',
    'Hilfezentrum': 'help-center-tour',

    'Create Product Model': 'create_model_object_tour',
    'Produktmodell Erstellen': 'create_model_object_tour',

    'Create Digital Product Pass': 'qr-code-creator',
    'Digitaler Produktpass erstellen': 'qr-code-creator',

    'Pricing Plans': 'manage-plans',
    'Preispläne': 'manage-plans',

    'Update Plans': 'update-plan',
    'Pläne aktualisieren': 'update-plan'
  };
  const deleteCookie = (name: string) => {
    Cookies.remove(name);
  };
  const getRouteHistory = (): RouteHistory => {
    if (typeof window !== 'undefined') {
      try {
        const stored = window.localStorage.getItem("routeHistory");
        return stored ? JSON.parse(stored) : { current: "", previous: "", context: "" };
      } catch (e) {
        return { current: "", previous: "", context: "" };
      }
    }
    return { current: "", previous: "", context: "" };
  };

  const setRouteHistory = (history: RouteHistory) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem("routeHistory", JSON.stringify(history));
    }
  };
  const handleStartTour = () => {
    if (navHeader) {
      const cookieName = cookieMap[navHeader];
      if (isArray(cookieName)) {
        cookieName.forEach((cookie) => {
          deleteCookie(cookie);
        })
        triggerRefresh();
      }
      else {
        deleteCookie(cookieName);
        triggerRefresh();
      }
    }
    else {
      const cookieName = cookieMap['empty'];
      deleteCookie(cookieName);
      triggerRefresh();
    }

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
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch company details");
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
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch user data");
      }
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [userInfo]);

  const handleRouteChangeLogic = (url: string) => {
    const currentHistory = getRouteHistory();
    if (url === "/asset-series") {
      setRouteHistory({ current: "", previous: "", context: "" });
    }

    if (currentHistory.current.includes("/asset-series-details/")) {
      setRouteHistory({
        current: url,
        previous: currentHistory.current,
        context: currentHistory.current
      });
    }
    else if (currentHistory.current.includes("/asset-series/model-view")) {
      const context = currentHistory.context?.includes("/asset-series-details/")
        ? currentHistory.context
        : currentHistory.previous;
      setRouteHistory({
        current: url,
        previous: currentHistory.current,
        context: context
      });
    }
    else if (url.includes("/asset-series/model-view") &&
      currentHistory.context?.includes("/asset-series-details/")) {
      setRouteHistory({
        current: url,
        previous: currentHistory.current,
        context: currentHistory.context
      });
    }

    else if (url.includes("/model-object/edit/")) {
      setRouteHistory({
        current: url,
        previous: currentHistory.current,
        context: currentHistory.context
      });
    }

    else if (currentHistory.current.includes("/asset-overview")) {
      setRouteHistory({
        current: url,
        previous: currentHistory.current,
        context: ""
      });
    }
    else {
      setRouteHistory({
        current: url,
        previous: currentHistory.current,
        context: currentHistory.context
      });
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const history = getRouteHistory();
    const previousRoute = history?.previous ;

    if (previousRoute) {
      setPreviousPageRoute(previousRoute);
    }

    const handleRouteChange = (url: string) => {
      handleRouteChangeLogic(url);
    };

    router.events.on("routeChangeStart", handleRouteChange);
    return () => {
      router.events.off("routeChangeStart", handleRouteChange);
    };
  }, [router]);



  const createAssetRoute = previousPageRoute?.includes(
    "/asset/create/create-asset"
  );

  const fullPath = router.asPath;
  const generateBreadcrumbItems = (): BreadcrumbItem[] => {
    let items: BreadcrumbItem[] = [];

    const createLastItem = (label: string): BreadcrumbItem => ({
      label,
      className: "current-page",
      command: (event: any) => {
        event.originalEvent.preventDefault();
        event.originalEvent.stopPropagation();
      },
    });

    if (fullPath.includes("/digital-pass-creator/qr-code-generator/create")) {
      return [createLastItem("Create QR")];
    }
    if (fullPath == "/asset-series") {
      return [
        {
          label: t("navbar.productModel"),
          className: "current-page",
          command: (event: any) => {
            event.originalEvent.preventDefault();
            event.originalEvent.stopPropagation();
          },
        }
      ];
    }
    if (fullPath.includes("/manage-plans")) {
      return [
        {
          label: t("navbar.planSettings"),
          command: (event) => {
            event.originalEvent.preventDefault();
            event.originalEvent.stopPropagation();
            setBuyPlans(true);
          }
        },
        createLastItem("Manage Plan")
      ];
    }
    if (fullPath.includes("/update-plan")) {
      const fromRoute = router.query.from;
      const previousRoute = router.query.previous;
      if (fromRoute === 'manage-plans' && previousRoute === 'plan-settings') {
        return [
          {
            label: t("navbar.planSettings"),
            command: (event) => {
              event.originalEvent.preventDefault();
              event.originalEvent.stopPropagation();
              setBuyPlans(true);
            }
          },
          {
            label: t("navbar.managePlan"),
            command: () => router.push({
              pathname: "/manage-plans",
              query: { from: 'plan-settings' }
            })
          },
          createLastItem(t("navbar.updatePlan"))
        ];
      }

      if (fromRoute === 'plan-settings') {
        return [
          {
            label: t("navbar.planSettings"),
            command: (event) => {
              event.originalEvent.preventDefault();
              event.originalEvent.stopPropagation();
              setBuyPlans(true);
            }
          },
          createLastItem(t("navbar.updatePlan"))
        ];
      }


      if (fromRoute === 'billing-settings') {
        return [
          {
            label: t("navbar.billingSettings"),
            command: () => router.push("/billing-settings")
          },
          createLastItem(t("navbar.updatePlan"))
        ];
      }

      // Default case
      return [
        {
          label: t("navbar.planSettings"),
          command: (event) => {
            event.originalEvent.preventDefault();
            event.originalEvent.stopPropagation();
            setBuyPlans(true);
          }
        },
        createLastItem(t("navbar.updatePlan"))
      ];
    }

    if (fullPath.includes("/asset-series-details")) {
      return [
        { label: t("navbar.assetModel"), url: "/asset-series" },
        createLastItem(t("navbar.assetModelDetails")),
      ];
    }

    if (fullPath.includes("/batch-details")) {
      return [
        { label: t("navbar.batches"), url: "/batches" },
        createLastItem(t("navbar.batchDetails")),
      ];
    }

    if (fullPath.includes("/model-object/create")) {
      return [
        { label: t("navbar.assetModel"), command: (() => router.push("/asset-series")) },
        createLastItem(t("navbar.createModelObject")),
      ];
    }

    if (fullPath.includes("/certificates?asset_ifric_id=")) {
      if (previousPageRoute?.includes("/asset-series-details")) {
        const productName = previousPageRoute.split("/asset-series-details/")[1];
        return [
          {
            label: t("navbar.assetModel"),
            url: "/asset-series",
          },
          {
            label: t("navbar.assetModelDetails"),
            url: `/asset-series-details/${productName}`,
          },
          createLastItem(t("navbar.certificates")),
        ];
      }
      return [
        {
          label: t("navbar.asset"),
          url: "/asset-overview",
        },
        createLastItem(t("navbar.certificates")),
      ];
    }

    if (fullPath.includes("/digital-pass-creator/qr-code-generator/urn:ifric:")) {
      const assetId = fullPath.split("urn:ifric:")[1];
      const routeHistory = getRouteHistory();

      if (createAssetRoute) {
        return [
          {
            label: t("navbar.asset"),
            url: "/asset-overview",
          },
          {
            label: t("navbar.createAsset"),
            url: `/asset/create/create-asset`,
          },
          createLastItem("Create QR"),
        ];
      } else if (routeHistory.context?.includes("/asset-series-details/")) {
        const productName = routeHistory.context.split("/asset-series-details/")[1];
        return [
          {
            label: t("navbar.assetModel"),
            url: "/asset-series",
          },
          {
            label: t("navbar.assetModelDetails"),
            url: `/asset-series-details/${productName}`,
          },
          {
            label: t("editAsset"),
            command: () => {
              router.push(`/asset/edit/urn:ifric:${assetId}`);
            }
          },
          createLastItem(t("navbar.editQR")),
        ];
      }

      else if (routeHistory.context?.includes("/asset-series-details/") &&
        routeHistory.previous?.includes("/asset/edit/")) {
        const productName = routeHistory.context.split("/asset-series-details/")[1];
        return [
          {
            label: t("navbar.assetModel"),
            url: "/asset-series",
          },
          {
            label: t("navbar.assetModelDetails"),
            url: `/asset-series-details/${productName}`,
          },
          {
            label: t("navbar.editAsset"),
            url: `/asset/edit/urn:ifric:${assetId}`,
          },
          createLastItem(t("navbar.editQR")),
        ];
      } else if (routeHistory.previous?.includes("/asset/edit/") ||
        routeHistory.previous?.includes("asset-overview")) {
        return [
          {
            label: t("navbar.asset"),
            url: "/asset-overview",
          },
          {
            label: t("navbar.editAsset"),
            url: `/asset/edit/urn:ifric:${assetId}`,
          },
          createLastItem(t("navbar.editQR")),
        ];
      } else {
        return [
          {
            label: t("navbar.asset"),
            url: "/asset-overview",
          },
          {
            label: t("navbar.editAsset"),
            url: `/asset/edit/urn:ifric:${assetId}`,
          },
          createLastItem(t("navbar.editQR")),
        ];
      }
    }

    if (fullPath.match(/\/model-object\/edit\/\S+/)) {
      const routeHistory = getRouteHistory();
      const modelId = fullPath.split('/model-object/edit/')[1];
      if (routeHistory.previous?.includes("/asset-series/model-view") &&
        routeHistory.context?.includes("/asset-series-details/")) {
        const productName = routeHistory.context.split("/asset-series-details/")[1];
        return [
          {
            label: t("navbar.assetModel"),
            command: () => {
              router.push("/asset-series");
            }
          },
          {
            label: t("navbar.assetModelDetails"),
            command: () => {
              router.push(`/asset-series-details/${productName}`);
            }
          },
          {
            label: t("navbar.modelView"),
            command: () => {
              // Set context before navigation to preserve breadcrumb state
              setRouteHistory({
                current: `/asset-series/model-view?value=${productName}&type=model`,
                previous: `/asset-series-details/${productName}`,
                context: `/asset-series-details/${productName}`
              });
              router.push(`/asset-series/model-view?value=${productName}&type=model`);
            }
          },
          createLastItem(t("navbar.editModel"))
        ];
      }

      // Coming directly from model-view
      if (routeHistory.previous?.includes("/asset-series/model-view")) {
        const productNameMatch = routeHistory.previous.match(/encodedProductName=([^&]+)/);
        const productName = productNameMatch ? decodeURIComponent(productNameMatch[1]) : '';

        return [
          {
            label: t("navbar.assetModel"),
            command: () => {
              router.push("/asset-series");
            }
          },
          {
            label: t("navbar.modelView"),
            command: () => {
              router.push(`/asset-series/model-view?value=${productName}&type=model`);
            }
          },
          createLastItem(t("navbar.editModel"))
        ];
      }

      // Coming from asset-series-details
      if (previousPageRoute?.includes("/asset-series-details")) {
        const productName = previousPageRoute.split("/asset-series-details/")[1];
        return [
          {
            label: t("navbar.assetModel"),
            command: () => {
              router.push("/asset-series");
            }
          },
          {
            label: t("navbar.assetModelDetails"),
            command: () => {
              router.push(`/asset-series-details/${productName}`);
            }
          },
          createLastItem(t("navbar.editModel"))
        ];
      }
      return [
        {
          label: t("navbar.assetModel"),
          command: () => {
            router.push("/asset-series");
          }
        },
        createLastItem(t("navbar.editModel"))
      ];
    }

    if (fullPath.includes("/model-object/create")) {
      let items: BreadcrumbItem[] = [createLastItem(t("navbar.createModelObject"))];

      if (previousRoute) {
        items.unshift({
          label: previousRoute.label,
          command: (() => router.push(previousRoute.path)),
        });
      }

      return items;
    }
    if (fullPath.includes("/asset-series/model-view")) {
      const productNameMatch = fullPath.match(/encodedProductName=([^&]+)/);
      const productName = productNameMatch ? productNameMatch[1] : '';
      const routeHistory = getRouteHistory();
      // 1) If we came DIRECTLY from /asset-series, skip the "asset-series-details" logic
      if (previousPageRoute === "/asset-series" && type === "draft" || type === "model") {
        return [
          { label: t("navbar.assetModel"), command: () => router.push("/asset-series") },
          createLastItem(t("navbar.modelView")),
        ];
      }

      if(previousPageRoute === "/asset-series" && type === "modelArchive"){
        return [
          { label: t("navbar.assetModel"), command: () => router.push("/asset-series") },
          createLastItem(t("navbar.modelArchiveView")),
        ];
      }
      
      // 2) If leftover context from /asset-series-details, show 3-level
      if (
        routeHistory.context?.includes("/asset-series-details/") ||
        previousPageRoute?.includes("/asset-series-details")
      ) {
        const contextProductName =
          routeHistory.context?.split("/asset-series-details/")[1] || productName;
        return [
          { label: t("navbar.assetModel"), command: () => router.push("/asset-series") },
          {
            label: t("navbar.assetModelDetails"),
            command: () => router.push(`/asset-series-details/${contextProductName}`)
          },
          createLastItem(t("navbar.modelView")),
        ];
      }

      // 3) Default case: “Asset Model → Model View”
      return [
        { label: t("navbar.assetModel"), command: () => router.push("/asset-series") },
        createLastItem(t("navbar.modelView")),
      ];
    }
    if (fullPath.includes("/asset/edit/urn:ifric:")) {
      const routeHistory = getRouteHistory();

      if(routeHistory.previous?.includes("/asset-view") && type =="asset_batch"){
        return [
          {
            label: t("navbar.batches"),
            url: "/batches",
          },
          {
            label: t("navbar.batchDetails"),
            url: previousPageRoute,
          },
          createLastItem(t("navbar.editAsset")),
        ];
      }

      if(previousPageRoute?.includes("/batch-details")){
          return [
          {
            label: t("navbar.batches"),
            url: "/batches",
          },
          {
            label: t("navbar.batchDetails"),
            url: previousPageRoute,
          },
          createLastItem(t("navbar.editAsset")),
        ];
      }
      
      if (routeHistory.context?.includes("/asset-series-details/")) {
        const productName = routeHistory.context.split("/asset-series-details/")[1];
        return [
          {
            label: t("navbar.assetModel"),
            url: "/asset-series",
          },
          {
            label: t("navbar.assetModelDetails"),
            url: `/asset-series-details/${productName}`,
          },
          createLastItem(t("navbar.editAsset")),
        ];
      }
      else if (previousPageRoute?.includes("/asset-view")) {
        const assetIdMatch = previousPageRoute.match(/assetId=([^&]+)/);
        const assetId = assetIdMatch ? decodeURIComponent(assetIdMatch[1]) : '';

        return [
          {
            label: t("navbar.asset"),
            url: "/asset-overview",
          },
          {
            label: t("navbar.assetView"),
            url: `/asset-view?value=${assetId}&type=asset`,
          },
          createLastItem(t("navbar.editAsset")),
        ];
      } else if (previousPageRoute?.includes("/asset-series-details")) {
        const productName = previousPageRoute.split("/asset-series-details/")[1];
        return [
          {
            label: t("navbar.assetModel"),
            url: "/asset-series",
          },
          {
            label: t("navbar.assetModelDetails"),
            url: `/asset-series-details/${productName}`,
          },
          createLastItem(t("navbar.editAsset")),
        ];
      } else {
        return [
          {
            label: t("navbar.asset"),
            url: "/asset-overview",
          },
          createLastItem(t("navbar.editAsset")),
        ];
      }
    }

    let pathParts = fullPath.split("/").filter((part) => part);
    if (pathParts.length > 0) {
      pathParts[pathParts.length - 1] =
        pathParts[pathParts.length - 1].split("?")[0];
    }
    if (fullPath === "/asset/create/create-batch-assets" && previousPageRoute?.includes("/asset-series-details")) {
      return [
        {
          label: t("navbar.assetModel"),
          url: "/asset-series",
        },
        {
          label: t("navbar.assetModelDetails"),
          url: previousPageRoute,
        },
        createLastItem(t("navbar.createBatchAsset")),
      ];
    }

    if (fullPath.includes("/asset/create/create-batch-assets")) {
      return [
        {
          label: t("navbar.asset"),
          command: (() => router.push("/asset-overview")),
        },
        createLastItem(t("navbar.createBatchAsset")),
      ];
    }
    if (fullPath.includes("/asset-view")) {
      if (batch_number) { 
        return [
          { label: t("navbar.batches"), url: "/batches" },
          createLastItem(`${t("navbar.assetView")}`),
        ];
      }
      if (type === "asset") {
        if (previousPageRoute?.includes("/asset/edit/urn:ifric:")) {
          return [
            { label: t("navbar.asset"), url: "/asset-overview" },
            createLastItem(t("navbar.assetView")),
          ];
        }
          return [
            { label: t("navbar.asset"), url: "/asset-overview" },
            createLastItem(t("navbar.assetView")),
          ];
      } else if (type === "model") {
        if (previousPageRoute?.includes("/asset-series-details/")) {
          const productName = previousPageRoute.split(
            "/asset-series-details/"
          )[1];

          return [
            { label: t("navbar.assetModel"), url: "/asset-series" },
            {
              label: t("navbar.assetModelDetails"),
              url: `/asset-series-details/${productName}`,
            },
            createLastItem(t("navbar.assetView")),
          ];
        } else if (previousPageRoute?.includes("/asset/edit/urn:ifric:")) {
          const productName = previousPageRoute.split(
            "/asset-series-details/"
          )[1];

          return [
            { label: t("navbar.assetModel"), url: "/asset-series" },
            {
              label: t("navbar.assetModelDetails"),
              url: `/asset-series-details/${productName}`,
            },
            createLastItem(t("navbar.assetView")),
          ];
        }
      }else if(type === "draft") {
          return [
            { label: t("navbar.asset"), url: "/asset-overview" },
            createLastItem(t("navbar.assetView")),
          ];  
      }else if(type === "archive"){
        return [
          { label: t("navbar.asset"), url: "/asset-overview" },
          createLastItem(t("navbar.assetArchiveView")),
        ]; 
      }else if(type === "batch_archive"){
        return [
          { label: t("navbar.batches"), url: "/batches" },
          createLastItem(t("navbar.assetArchiveView")),
        ]; 
      }else if(type === "asset_batch"){
        const batchDetailsRoute = previousPageRoute;
        if (previousPageRoute?.includes("/batch-details")) {
          return [
            { label: t("navbar.batches"), url: "/batches" },
            {
              label: t("navbar.batchDetails"),
              url: previousPageRoute,
            },
            createLastItem(t("navbar.assetView")),
          ];
        } else if (previousPageRoute?.includes("/asset/edit/urn:ifric:")) {
          return [
            { label: t("navbar.batches"), url: "/batches" },
            {
              label: t("navbar.batchDetails"),
              url: batchDetailsRoute,
            },
            createLastItem(t("navbar.assetView")),
          ];
        }
      }
  }

    if (fullPath.includes("/issue-tickets")) {
      if (previousPageRoute?.includes("help-center")) {
        return [
          {
            label: t("navbar.helpCenter"),
            url: "/help-center",
          },
          createLastItem(t("navbar.issueTickets")),
        ];
      }
      return [createLastItem(t("navbar.issueTickets"))];
    }
    if (fullPath.includes("/help-center")) {
      return [
        createLastItem(t("navbar.helpCenter"))
      ];
    }
    if (
      fullPath.includes("asset/create/create-asset") &&
      previousPageRoute?.includes("/asset-series-details")
    ) {
      return [
        {
          label: t("navbar.assetModel"),
          url: "/asset-series",
        },
        {
          label: t("navbar.assetModelDetails"),
          url: previousPageRoute,
        },
        createLastItem(t("navbar.createAsset")),
      ];
    } else if (pathParts.join("/") === "asset/create/create-asset") {
      return [
        {
          label: t("navbar.asset"),
          command: (() => router.push("/asset-overview")),
        },
        createLastItem(t("navbar.createAsset")),
      ];
    }

    let currentPath = "/dashboard";

    if (
      pathParts[0] === "asset" ||
      pathParts[0] === "assets" ||
      pathParts[0] === "asset-overview"
    ) {
      items.push({
        label: t("navbar.products"),
        url: "/asset-overview",
      });
      if (pathParts.length === 1) {
        items[0].className = "current-page";
        return items;
      }
    } else {
      items.push({
        label: pathParts[0].charAt(0).toUpperCase() + pathParts[0].slice(1),
        url: `/${pathParts[0]}`,
        className: pathParts.length === 1 ? "current-page" : "",
      });
      if (pathParts.length === 1) {
        return items;
      }
    }

    for (let i = 1; i < pathParts.length; i++) {
      let part = pathParts[i];
      currentPath += `/${part}`;
      let label = part
        .replace(/-/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());

      switch (part) {
        case "create":
          label = t("navbar.createAsset");
          break;
        case "edit":
          label = t("navbar.editAsset");
          break;
        case "assetseries":
          label = t("navbar.assetModel");
          break;
      }

      const isLast = i === pathParts.length - 1;
      items.push(
        isLast
          ? createLastItem(label)
          : {
            label,
            url: currentPath,
          }
      );
    }

    items = items.filter(
      (item, index, self) =>
        index === self.findIndex((t) => t.label === item.label)
    );

    return items;
  };

  const breadcrumbItems = generateBreadcrumbItems();
  const showBackButton = breadcrumbItems.length >= 2;

  const handleBackClick = () => {
    router.back();
  };

  const home = {
    label: "",
    url: "/dashboard",
    template: () => (
      <div className="flex gap-1 align-items-center">
        {showBackButton && (
          <Button
            icon="pi pi-angle-double-left"
            onClick={handleBackClick}
            className="p-button-text p-button-rounded p-button-secondary -ml-1"
            style={{ color: "#6c757d", padding: "0px 2px 0px 12px", height: "auto", width: "fit-content" }}
            aria-label="Go back"
          />
        )}
        <Link href="/dashboard" legacyBehavior>
          <img
            src="/sidebar/home_icon.svg"
            alt="Home"
            width={18}
            height={17}
            style={{ cursor: "pointer" }}
            className=""
          />
        </Link>
      </div>
    ),
  };

  // const planLimitsDialogHeader = () => {
  //   return (
  //     <div>
  //       <div className="plan_limits_title">
  //         {t("navbar.yourLimits")}
  //       </div>
  //       <div className="plan_limits_title_sub">
  //       {t("navbar.renew")}
  //       </div>
  //     </div>
  //   )
  // }

  return (
    <>
      <Toast ref={toast} />
      <div className="flex gap-3 align-items-center asset-overview-header justify-content-between">
        <div className="flex justify-content-between">
          <div className="flex align-items-center">
            <div>
              <h2 className="nav-header">
                {fullPath.includes(
                  "/digital-pass-creator/qr-code-generator/urn:ifric:"
                ) && createAssetRoute
                  ? t("navbar.createDigitalProductPass")
                  : navHeader}
              </h2>
              {router.pathname !== "/dashboard" ? (
                <BreadCrumb
                  model={breadcrumbItems}
                  home={home}
                  suppressHydrationWarning
                  pt={{
                    root: {
                      'aria-current': undefined
                    }
                  }}
                  className={`nav-breadcrumb p-0 border-none bg-transparent ${breadcrumbItems.length < 2 ? "mt-2 ml-2" : ""
                    }`}
                />
              ) : (
                <div className="flex align-items-center">
                  <div className="flex flex-column">
                    <h2 className="dashboard-user-name">
                      {userData?.company_name.length > 40 ? `${userData?.company_name.slice(0, 40)}...` : userData?.company_name}
                    </h2>
                    <div className="flex align-items-center  company_id_container">
                      <div>
                        <img
                          width="16px"
                          height="16px"
                          style={{ marginTop: "4px" }}
                          src="/dashboard-images/company-id-icon.svg" alt="company-id-icon" />
                      </div>
                      <div className="user-company-name">
                        {formatCompanyId(userData?.company_id)}
                      </div>
                      <Button
                        onClick={() =>
                          copyToClipboard(userData?.company_id,toast || "")
                        }
                        className="p-button-text p-button-rounded p-button-secondary px-0 ml-1"
                        tooltip={t("navbar.copyIfricId")}
                        tooltipOptions={{ position: "top" }} style={{ flexShrink: "0" }}
                      >
                        <img
                          width="15px"
                          height="15px"
                          src="/copy-id-icon.svg" alt="copy-id-icon" />
                      </Button>
                    </div>
                  </div>
                  {userData?.verificationMessage && (
                    <Message
                      severity={userData?.company_verified === 'unverified' ? 'error' : 'info'}
                      text={userData.verificationMessage}
                      className="certificate-msg-nav ml-8 mt-2"
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-3 nav-items">
          {/* <Button
            className="nav_icon_button"
            onClick={() => setBuyPlans(true)}
            tooltip={t("navbar.managePlan")}
            tooltipOptions={{ event: 'hover', position: 'bottom', className: 'navbar_tooltip' }}
          >
            <img
              src="/dashboard-collapse/shopping-cart.svg"
              alt="cart-icon"
              className="qr_nav_icon"
            />
          </Button> */}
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

          {/* <Button
            className="nav_icon_button"
            onClick={() =>
              router.push("/digital-pass-creator/qr-code-generator/create")
            }
            title="Visit QR code setup page"
          >
            <img
              src="/dashboard-collapse/qr-code.svg"
              alt="qr-icon"
              className="qr_nav_icon"
            />
          </Button> */}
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
          {/* <Button
            className="nav_icon_button"
            onClick={() => router.push("/dashboard")}
            title="Go to dashboard"
          >
            <img src="/app-icon.svg" alt="app-icon" />
          </Button> */}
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
              <nav style={{marginLeft: '-12px'}} className={`nav_localization_panel ${dropdownVisible ? 'current' : ''}`}>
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
        {/* <Dialog className="plan_limits_dialog" position="top" draggable={false} header={planLimitsDialogHeader} visible={limitsVisible} onHide={() => setLimitsVisible(false)}>
          <PlanLimits />
        </Dialog> */}
      </div>
    </>
  );
};

export default Navbar;
