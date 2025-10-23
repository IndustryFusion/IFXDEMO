import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import "../styles/custom-plans.css";

import Sidebar from "@/components/sidebar";
import Navbar from "@/components/navbar";
import CustomPlans from "@/components/customPlans/custom-plans";
import AddOn from "@/components/customPlans/add_on";
import UpdatePlanSummary from "@/components/customPlans/updatePlanSummary";
import LiveSubscribeCard from "@/components/customPlans/live-subscribe-card";

import { Toast } from "primereact/toast";
import { showToast } from "@/utility/toast";
import { getAccessGroup } from "@/utility/indexed-db";
import { getCompanySubscriptionAndDppAccess } from "@/utility/auth";
import axios from "axios";
import { ChangePlanProvider } from "@/components/ui-navigation-guide/update-plan";
import InputSwitchCommon from "@/components/customPlans/monthly-yearly-toggle";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";

interface CompanySubscription {
  _id: string;
  company_id: string;
  product_name: string;
  subscription_id: string | null;
  status: string;
  email: string;
  created_time: string;
  __v: number;
  current_term_ends_at: string;
  current_term_starts_at: string;
  last_billing_at: string;
  next_billing_at: string;
}

interface SubscriptionDppAccess {
  _id: string;
  company_subscription_id: string;
  company_id: string;
  currency_code: string;
  interval_unit: string;
  previous_plan: string | null;
  plan_code: string;
  plan_cost: number;
  temp_hold: string | null;
  date_of_deactivation: string;
  asset_series_base_limit: number;
  asset_series_base_remaning: number;
  payment_declined_count?: number;
  dpp_base_storage_limit: number;
  dpp_base_storage_remaining: number;
  product_cert_base_limit: number;
  product_cert_base_remaining: number;
  storage_addon: string | null;
  addon_storage_cost: number;
  addon_storage_limit: number;
  addon_storage_remaining: number;
  product_cert_addon_cost: number;
  product_cert_addon: string | null;
  product_cert_addon_limit: number;
  product_cert_addon_remaining: number;
  company_cert_addon_cost: number;
  company_cert_addon: string;
  company_cert_valid_from: string;
  company_cert_valid_till: string;
  __v: number;
}

const ChangeSubscriptionPlan: React.FC = () => {
  const router = useRouter();
  const toast = useRef<Toast>(null);


  const [companySubscription, setCompanySubscription] = useState<CompanySubscription | null>(null);
  const [subscriptionDppAccess, setSubscriptionDppAccess] = useState<SubscriptionDppAccess | null>(null);


  const [isYearly, setIsYearly] = useState<boolean>(false);
  const [selectedPlanCode, setSelectedPlanCode] = useState<string>("1");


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

  // Fetch plan data from backend
  const fetchPlanStatus = async () => {
    try {
      const companyData = await getAccessGroup();
      const company_ifric_id = companyData.company_ifric_id;
      const response = await getCompanySubscriptionAndDppAccess(company_ifric_id);

      if (response && response.status === 200 && response.data) {
        const { company_subscription, subscription_dpp_access } = response.data;
        setCompanySubscription(company_subscription);
        setSubscriptionDppAccess(subscription_dpp_access);
        setSelectedPlanCode(subscription_dpp_access.plan_code || "1");
        setAddonSelections({
          selectedProductCertificates: {
            addon_code: "A2",
            addon_quantity: subscription_dpp_access.product_cert_addon_limit.toString(),
            addon_amount: subscription_dpp_access.product_cert_addon_cost,
            addon_checked: !!subscription_dpp_access.product_cert_addon,
          },
          selectedStorage: {
            addon_code: "A1",
            addon_quantity: subscription_dpp_access.addon_storage_limit.toString(),
            addon_amount: subscription_dpp_access.addon_storage_cost,
            addon_checked: !!subscription_dpp_access.storage_addon,
          },
          selectedCompanyCertificates: {
            addon_code: "A3",
            addon_quantity: "1",
            addon_amount: subscription_dpp_access.company_cert_addon_cost,
            addon_checked: !!subscription_dpp_access.company_cert_addon,
          },
        });
      }
    } catch (error: any) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(
          toast,
          "error",
          "Error",
          error.response.data?.message || "Failed to fetch plan data"
        );
      } else {
        showToast(toast, "error", "Error", "Failed to fetch plan data");
      }
    }
  };
  const handlePlanTypeChange = (yearly: boolean) => {
    setIsYearly(yearly);
  };
  useEffect(() => {
    fetchPlanStatus();
  }, []);

  return (
    <div className="flex">
      <Toast ref={toast} />
      <Sidebar />
      <div className="main_content_wrapper">
        <div>
          <Navbar navHeader="Update Plans" />
        </div>
        <ChangePlanProvider> </ChangePlanProvider>
        <div className="custom-plans-wrapper">
          <div className="custom-plans-container" style={{ padding: "20px" }}>
            <InputSwitchCommon 
              isYearly={isYearly}
              onPlanTypeChange={handlePlanTypeChange}
              router={router}
            />
            <CustomPlans
              companySubscription={companySubscription}
              subscriptionDppAccess={subscriptionDppAccess}
              isYearly={isYearly}
              onPlanTypeChange={handlePlanTypeChange}
              selectedPlanCode={selectedPlanCode}
              onPlanSelect={setSelectedPlanCode}
            />

    
            <AddOn
              companySubscription={companySubscription}
              subscriptionDppAccess={subscriptionDppAccess}
              addonSelections={addonSelections}
              onAddonSelectionsChange={setAddonSelections}
              isYearly={isYearly}
            />

           
            <UpdatePlanSummary
              companySubscription={companySubscription}
              subscriptionDppAccess={subscriptionDppAccess}
              isYearly={isYearly}
              selectedPlanCode={selectedPlanCode}
              addonSelections={addonSelections}
            />
          </div>
        </div>
       
      </div>
    </div>
  );
};

export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        "navigation", "settings","update-plan","ui-guide-custom-tooltip","settings"
    ])),
    },
  };
}

export default ChangeSubscriptionPlan;
