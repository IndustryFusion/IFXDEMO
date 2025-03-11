import { useTranslation } from "next-i18next";
import { BreadCrumb } from "primereact/breadcrumb";
import "../styles/horizontal-navbar.css";
import "../styles/asset-overview.css";
import ProfileDialog from "./profile-dialog";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { getAccessGroup } from "@/utility/indexed-db";
import Image from "next/image";
import Link from "next/link";
import { Message } from "primereact/message";
import { Button } from "primereact/button";
import { getCompanyDetailsById } from "@/utility/auth";
import { Toast } from "primereact/toast";
import { getUserDetails } from "@/utility/setting";
import ProfileMenu from "./profile-menu";
import axios from "axios";
import { showToast } from "@/utility/toast";
import SettingsDialog from "./settings/settings-dialog";

type NavbarProps = {
  navHeader?: string;
  previousRoute?: {
    path: string;
    label: string;
  };
};

type UserData = {
  user_name: string;
  company_id: string;
  company_name: string;
  user_image: string
};

type BreadcrumbItem = {
  label: string;
  url?: string;
  className?: string;
  command?: (event: any) => void;
};

const Navbar: React.FC<NavbarProps> = ({ navHeader }) => {
  const { t } = useTranslation(["overview", "placeholder"]);
  const [profileDetail, setProfileDetail] = useState(false);
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [buyPlans, setBuyPlans] = useState(false);
  const [previousPageRoute, setPreviousPageRoute] = useState<string | null>(
    null
  );
  const toast = useRef<Toast>(null);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(toast, "success", "Copied", "IFRIC ID copied to clipboard");
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const fetchCompanyDetails = async (
    companyIfricId: string
  ) => {
    try {
      const response = await getCompanyDetailsById(companyIfricId);
      console.log("Full API response:", response);
      
      if (response && response.data && Array.isArray(response.data) && response.data.length > 0) {
        console.log("API response data:", response.data);
        console.log("First item in data array:", response.data[0]);

        return response.data[0];
      } else {
        console.log("API response does not contain expected data structure");
        return {};
      }
    } catch (error) {
      console.error("Failed to fetch company details:", error);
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
        console.log("Fetched company name:", companyDetails);

        const dataToSend = {
          user_email: companyDetails.email,
          company_ifric_id: companyDetails.company_ifric_id,
        };

        // Fetch user data
        const response = await getUserDetails(dataToSend);

        if(Object.keys(companyDetails).length) {
          setUserData((prevState) => {
            const newState = {
              ...prevState!,
              company_name: companyDetails.company_name,
              user_image: response?.data[0].user_image ? response?.data[0].user_image : ""
            };
            console.log("Updated user data state:", newState);
            return newState;
          });
        }
      }
    } catch (error) {
      console.error("Failed to fetch user data:", error);
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch user data");
      }
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    const storedPreviousRoute = localStorage.getItem("previousRoute");
    setPreviousPageRoute(storedPreviousRoute);

    const handleRouteChange = (url: string) => {
      localStorage.setItem("previousRoute", router.asPath);
    };
    router.events.on("routeChangeStart", handleRouteChange);
    return () => {
      router.events.off("routeChangeStart", handleRouteChange);
    };
  }, [router]);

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

    if (fullPath.includes("/manage-plans")) {
      return [
        { 
          label: "Plan Settings", 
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
            label: "Plan Settings",
            command: (event) => {
              event.originalEvent.preventDefault();
              event.originalEvent.stopPropagation();
              setBuyPlans(true);
          }
          },
          {
            label: "Manage Plan",
            command: () => router.push({
              pathname: "/manage-plans",
              query: { from: 'plan-settings' }
            })
          },
          createLastItem("Update Plan")
        ];
      }

      if (fromRoute === 'plan-settings') {
        return [
          { 
            label: "Plan Settings",
            command: (event) => {
              event.originalEvent.preventDefault();
              event.originalEvent.stopPropagation();
              setBuyPlans(true);
          }  
          },
          createLastItem("Update Plan")
        ];
      }


    if (fromRoute === 'billing-settings') {
      return [
        { 
          label: "Billing Settings",
          command: () => router.push("/billing-settings")
        },
        createLastItem("Update Plan")
      ];
    }

  // Default case
  return [
    { 
      label: "Plan Settings",
      command: (event) => {
        event.originalEvent.preventDefault();
        event.originalEvent.stopPropagation();
        setBuyPlans(true);
    }  
    },
    createLastItem("Update Plan")
  ];
}

    let pathParts = fullPath.split("/").filter((part) => part);
    if (pathParts.length > 0) {
      pathParts[pathParts.length - 1] = pathParts[pathParts.length - 1].split("?")[0];
    }

    let currentPath = "/dashboard";

    if (
      pathParts[0] === "asset" ||
      pathParts[0] === "assets" ||
      pathParts[0] === "asset-overview"
    ) {
      items.push({
        label: "PDT Overview",
        command: () => router.push('/asset-overview'),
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
          label = "Create Asset";
          break;
        case "edit":
          label = "Edit Asset";
          break;
      }

      const isLast = i === pathParts.length - 1;
    items.push(
      isLast || part === "edit" || part === "create" 
      ? createLastItem(label)
      : {
        label,
        url: currentPath,
      }
    );

      // Stop breadcrumb generation after "Edit Asset" like we wont inlclude urn-ifric part 
      if (part === "edit") {
        break;
      }
    }

    // Filter out duplicate labels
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
            className="p-button-text p-button-rounded p-button-secondary -ml-3"
            style={{ color: "#6c757d", padding: "0px 2px 0px 12px", height: "auto", width: "fit-content" }}
            aria-label="Go back"
          />
        )}
        <Link href="/dashboard" legacyBehavior>
          <Image
            src="/sidebar/home_icon.svg"
            alt="Home"
            width={18}
            height={17}
            style={{ cursor: "pointer" }}
            className="-mt-1"
          />
        </Link>
      </div>
    ),
  };
  return (
    <>
      <Toast ref={toast} />
      <div className="flex gap-3 align-items-center asset-overview-header justify-content-between">
        <div className="flex justify-content-between">
          <div className="flex align-items-center">
            <div>
              <h2 className="nav-header ">{navHeader}</h2>
              {router.pathname !== "/dashboard" ? (
                <BreadCrumb
                  model={breadcrumbItems}
                  home={home}
                  className={`nav-breadcrumb p-1 border-none bg-transparent ${
                  breadcrumbItems.length < 2 ? "ml-1" : "mt-2"
                }`}
                />
              ) : (
                <div className="flex align-items-center">
                  <div className="flex flex-column">
                    <h2 className="dashboard-user-name">
                      {userData?.company_name}
                    </h2>
                    <div className="flex align-items-center">
                      <h3 className="user-company-name">
                        {userData?.company_id}
                      </h3>
                      <Button
                        icon="pi pi-copy"
                        onClick={() =>
                          copyToClipboard(userData?.company_id || "")
                        }
                        className="p-button-text p-button-rounded p-button-secondary ml-2"
                        tooltip="Copy IFRIC ID"
                        tooltipOptions={{ position: "top" }} style={{flexShrink: "0"}}
                      />
                    </div>
                  </div>
                  <Message
                    severity="info"
                    text="In the background, verification of company details is in progress; we will notify you."
                    className="certificate-msg-nav ml-8 mt-2"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-3 nav-items">
          <button
            className="nav_icon_button"
            onClick={() => router.push("/issue-tickets")}
          >
            <img
              src="/notification-icon.svg"
              alt="notification-icon"
              width={19}
              height={20}
            />
          </button>
          <button
            className="nav_icon_button"
            onClick={() => router.push("/dashboard")}
          >
            <img src="/app-icon.svg" alt="app-icon" />
          </button>
          {/* <div className="nav_avatar" onClick={() => setProfileDetail(true)}>
            {(userData?.user_image && userData?.user_image.length > 0) ?
              <img src={userData.user_image} alt="Image" style={{borderRadius: "100px"}} width="55" height="55" />
              :
              userData?.user_name.charAt(0).toUpperCase()
            }
          </div> */}
          <ProfileMenu />
        </div>
      </div>
      {profileDetail && (
        <ProfileDialog
          profileDetailProp={profileDetail}
          setProfileDetailProp={setProfileDetail}
        />
      )}
      {buyPlans &&
          <SettingsDialog
            visible={buyPlans}
            setVisible={setBuyPlans}
            buyPlans={buyPlans}
          />
        }
    </>
  );
};

export default Navbar;
