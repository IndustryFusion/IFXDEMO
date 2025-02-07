import React, { useEffect } from "react";
import "../../styles/custom-plans.css";
import PricingCard from "./pricing-card";
import { TabView, TabPanel } from "primereact/tabview";
import { useRouter } from "next/router";

interface PlanData {
  planType: "monthly" | "yearly";  
  basicPrice: string;
  basicSubtext: string;
  premiumPrice: string;
  premiumSubtext: string;
  enterprisePrice: string;
  enterpriseSubtext: string;
}

const monthlyPlanData: PlanData = {
  planType: "monthly",
  basicPrice: "Free",
  basicSubtext: "/ forever",
  premiumPrice: "29,90 €",
  premiumSubtext: "/ mo",
  enterprisePrice: "69,90 €",
  enterpriseSubtext: "/ mo",
};

const yearlyPlanData: PlanData = {
  planType: "yearly",
  basicPrice: "Free",
  basicSubtext: "/ forever",
  premiumPrice: "299.90 €",
  premiumSubtext: "/year",
  enterprisePrice: "699.90 €",
  enterpriseSubtext: "/year",
};

export interface CustomPlansProps {
  companySubscription: any;    
  subscriptionDppAccess: any;
  onPlanTypeChange?: (isYearly: boolean) => void;
  selectedPlanCode: string;
  onPlanSelect: (planCode: string) => void;
  isYearly: boolean;
}

const CustomPlans: React.FC<CustomPlansProps> = ({
  companySubscription,
  subscriptionDppAccess,
  onPlanTypeChange,
  selectedPlanCode,
  onPlanSelect,
  isYearly 
}) => {
  const router = useRouter();

  useEffect(() => {
    if (subscriptionDppAccess?.interval_unit && onPlanTypeChange) {
      const shouldBeYearly = subscriptionDppAccess.interval_unit === "years";
      if (shouldBeYearly !== isYearly) {
        onPlanTypeChange(shouldBeYearly);
      }
    }
  }, [subscriptionDppAccess]);

  const handlePlanChange = (newIsYearly: boolean) => {
    if (onPlanTypeChange) {
      onPlanTypeChange(newIsYearly);
    }
    
    if (subscriptionDppAccess?.plan_code) {
      const newCode = subscriptionDppAccess.plan_code;
      onPlanSelect(newCode);
    }
  };


  const activeTabIndex = isYearly ? 1 : 0;
  const currentPlanData = isYearly ? yearlyPlanData : monthlyPlanData;
  const planPrices = {
    premium: isYearly ? 299.90 : 29.90,
    enterprise: isYearly ? 699.90 : 69.90,
  };

  return (
    <div className="custom-plan-wrapper">
      <TabView
        activeIndex={activeTabIndex}
        onTabChange={(e) => handlePlanChange(e.index === 1)}
      >
        <TabPanel header="Monthly" className="spaced-tab-panel">
          <div className="pricing-card-container">
            <PricingCard
              planData={currentPlanData}
              companySubscription={companySubscription}
              subscriptionDppAccess={subscriptionDppAccess}
              isYearly={isYearly}
              selectedPlanCode={selectedPlanCode}
              onPlanSelect={onPlanSelect}
              planPrices={planPrices}
            />
          </div>
        </TabPanel>
        <TabPanel
          header={
            <span className="tab-header">
              Yearly <span className="yearly-value">(-15% OFF)</span>
            </span>
          }
          className="spaced-tab-panel"
        >
          <div className="pricing-card-container">
            <PricingCard
              planData={currentPlanData}
              companySubscription={companySubscription}
              subscriptionDppAccess={subscriptionDppAccess}
              isYearly={isYearly}
              selectedPlanCode={selectedPlanCode}
              onPlanSelect={onPlanSelect}
              planPrices={planPrices}
            />
          </div>
        </TabPanel>
      </TabView>
    </div>
  );
};

export default CustomPlans;