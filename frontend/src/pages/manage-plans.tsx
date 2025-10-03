import AddOn from "@/components/customPlans/add_on";
import CustomPlans from "@/components/customPlans/custom-plans";
import PlanSummary from "@/components/customPlans/plan-summary";
import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import React, { useEffect, useRef, useState } from "react";
import "../styles/custom-plans.css";
import { getCompanySubscriptionAndDppAccess } from "@/utility/auth";
import { getAccessGroup } from "@/utility/indexed-db";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { useRouter } from "next/router";
import { ManagePlansTourProvider } from "@/components/ui-navigation-guide/manage-plan";
import InputSwitchCommon from "@/components/customPlans/monthly-yearly-toggle";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import { useTranslation } from "next-i18next";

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
  payment_declined_count: number;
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

const PricingPlans = () => {
  const toast = useRef<Toast>(null);
  const router = useRouter();
  const [companySubscription, setCompanySubscription] = useState<CompanySubscription | null>(null);
  const [subscriptionDppAccess, setSubscriptionDppAccess] = useState<SubscriptionDppAccess | null>(null);
  const [isYearlyBilling, setIsYearlyBilling] = useState<boolean>(false);
  const [selectedPlanCode, setSelectedPlanCode] = useState<string>("1");
  const [loaded, setLoaded] = useState<boolean>(false);
  const { t } = useTranslation("navigation");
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

  const fetchPlanStatus = async () => {
    try {
      const companyData = await getAccessGroup();
      const company_ifric_id = companyData.company_ifric_id;
      const response = await getCompanySubscriptionAndDppAccess(company_ifric_id);
      if (response && response.status == 200) {
        setCompanySubscription(response.data.company_subscription);
        setSubscriptionDppAccess(response.data.subscription_dpp_access)
        setLoaded(true)
      }
    }
    catch (error) {
      setLoaded(true);
    }
  };

  useEffect(() => {
    if ( subscriptionDppAccess?.interval_unit) {
      const isYearly = subscriptionDppAccess.interval_unit === 'years';
      setIsYearlyBilling(isYearly);
    
    }
  }, [subscriptionDppAccess]);

  useEffect(() => {
    fetchPlanStatus();
  }, []);

  const handleNavigate = () => {
    const currentRoute = router.query.from;
    router.push({
      pathname: '/update-plan',
      query: { 
        from: 'manage-plans',
        previous: currentRoute 
      }
    });
  };

  const handlePlanTypeChange = (isYearly: boolean) => {
    setIsYearlyBilling(isYearly);
  };

  return (
    <div className="flex">
      <Toast ref={toast} />
      <Sidebar />
      <div className="main_content_wrapper">
        <div>
          <Navbar navHeader="Pricing Plans" />
        </div>
        <div className="custom-plans-wrapper">
          <div className="custom-plans-container">
            {loaded ? (
              <ManagePlansTourProvider companySubscriptionStatus={companySubscription?.status} children={undefined}>
              </ManagePlansTourProvider>
            ) : null}
            {companySubscription?.status === "live" && (
              <div style={{
                paddingInline: '20px',
                display: 'flex',
                justifyContent: 'flex-end'
              }}>
                <Button
                  onClick={handleNavigate}
                  className="subscribe-card-btn mr-3"
                >
                  {t("navbar.updatePlan")}
                  <img
                    src="/time-schedule.svg"
                    alt="manage-plan-img"
                    className="ml-2"
                  />
                </Button>
              </div>
            )}
            <InputSwitchCommon 
              isYearly={isYearlyBilling}
              onPlanTypeChange={handlePlanTypeChange}
              router={router}
            />
            <CustomPlans
              companySubscription={companySubscription}
              subscriptionDppAccess={subscriptionDppAccess}
              onPlanTypeChange={handlePlanTypeChange}
              selectedPlanCode={selectedPlanCode}
              onPlanSelect={setSelectedPlanCode}
              isYearly={isYearlyBilling} 
            />
            <AddOn
              companySubscription={companySubscription}
              subscriptionDppAccess={subscriptionDppAccess}
              addonSelections={addonSelections}
              onAddonSelectionsChange={setAddonSelections}
              isYearly={isYearlyBilling} 
              />
            {companySubscription?.status !== "live" && (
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
    </div>
  );
};

export async function getServerSideProps({ locale }: { locale: string }) {
  return {
    props: {
      ...(await serverSideTranslations(locale, [
        "navigation",
        "settings"
    ])),
    },
  };
}

export default PricingPlans;