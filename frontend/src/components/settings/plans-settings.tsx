
import React, { useEffect, useRef, useState } from "react";
import CustomPlans from "../customPlans/custom-plans";
import PlanSummary from "../customPlans/plan-summary";
import AddOn from "../customPlans/add_on";
import { getAccessGroup } from "@/utility/indexed-db";
import { getCompanySubscriptionAndDppAccess } from "@/utility/auth";
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import LiveSubscribeCard from "../customPlans/live-subscribe-card";
import { BreadCrumb } from "primereact/breadcrumb";
import { MenuItem } from "primereact/menuitem";
import axios from "axios";
import { useRouter } from "next/router";
import { useRefreshContext } from "@/utility/refresh-provider";
import { usePaymentContext } from "@/utility/payment-context";
import InputSwitchCommon from "../customPlans/monthly-yearly-toggle";
import DataBanner from "./data-banner";

interface PlansProps {
  setVisible: (visible: boolean) => void;
  settingsBreadcrumbs: {
    home: MenuItem;
    items: MenuItem[];
  };
}

export default function PlansSettings (){
  const toast = useRef<Toast>(null);
  const router = useRouter();
  const { triggerRefresh } = useRefreshContext();
  const { isPaymentTabOpened, setPaymentTabOpened } = usePaymentContext();
  const [companySubscription, setCompanySubscription] = useState<any>(null);
  const [subscriptionDppAccess, setSubscriptionDppAccess] = useState<any>(null);
  const [liveStatus, setLiveStatus] = useState<string>("");
  const [isYearlyBilling, setIsYearlyBilling] = useState(false);
  const [selectedPlanCode, setSelectedPlanCode] = useState<string>("1");
  const [loaded, setLoaded] = useState(false)
  const [addonSelections, setAddonSelections] = useState({
    selectedProductCertificates: {
      addon_code: "A2",
      addon_quantity: "0",
      addon_amount: 0,
      addon_checked: false,
    },
    selectedStorage: {
      addon_code: "A1",
      addon_quantity: "0",
      addon_amount: 0,
      addon_checked: false,
    },
    selectedCompanyCertificates: {
      addon_code: "A3",
      addon_quantity: "1",
      addon_amount: 99.9,
      addon_checked: false,
    },
  });

  const handlePlanTypeChange = (isYearly: boolean) => {
    setIsYearlyBilling(isYearly);
  };

  const fetchSubscriptionAndDppAccess = async () => {
    try {
      const companyData = await getAccessGroup();
      const company_ifric_id = companyData.company_ifric_id;
      const response = await getCompanySubscriptionAndDppAccess(company_ifric_id);

      if (response && response.data) {
        setCompanySubscription(response.data.company_subscription);
        setSubscriptionDppAccess(response.data.subscription_dpp_access);
        const isLive = response.data.company_subscription?.status === "live";
        setLiveStatus(isLive ? "live" : "");
        setLoaded(true)
      } else {
        showToast(toast, "error", "Error", "Failed to fetch subscription details");
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data?.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch subscription data");
      }
    }
  };

  useEffect(() => {
    fetchSubscriptionAndDppAccess();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && isPaymentTabOpened) {
        setPaymentTabOpened(false);
        triggerRefresh(2000);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return (
    <div className="settings_tab_content">
      <Toast ref={toast} />
      <DataBanner />
      <div className="mb-5">
        <div className="custom-plans-container">
        
          <LiveSubscribeCard 
            companySubscription={companySubscription}
            subscriptionDppAccess={subscriptionDppAccess}
          />
          <InputSwitchCommon
            isYearly={isYearlyBilling}
            onPlanTypeChange={handlePlanTypeChange}
            router={router}
          />
          <CustomPlans
            companySubscription={companySubscription}
            subscriptionDppAccess={subscriptionDppAccess}
            selectedPlanCode={selectedPlanCode}
            onPlanSelect={setSelectedPlanCode}
            onPlanTypeChange={handlePlanTypeChange}
            isYearly={isYearlyBilling}
          />
          <AddOn
            companySubscription={companySubscription}
            subscriptionDppAccess={subscriptionDppAccess}
            addonSelections={addonSelections}
            onAddonSelectionsChange={setAddonSelections}
            isYearly={isYearlyBilling}
          />
          {liveStatus !== "live" && loaded &&(
            <PlanSummary 
              companySubscription={companySubscription}
              subscriptionDppAccess={subscriptionDppAccess}
              addonSelections={addonSelections}
              selectedPlanCode={selectedPlanCode}
              isYearly={isYearlyBilling}
            />
          )}

        </div>
      </div>
    </div>
  );
};