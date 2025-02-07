import "../../styles/custom-plans.css";
import React, { useEffect, useRef } from "react";

export interface PlanData {
  planType: "monthly" | "yearly";
  basicPrice: string;
  basicSubtext: string;
  premiumPrice: string;
  premiumSubtext: string;
  enterprisePrice: string;
  enterpriseSubtext: string;
}

interface PricingCardProps {
  planData: PlanData;
  companySubscription: any;
  subscriptionDppAccess: any;
  isYearly: boolean;
  selectedPlanCode: string;
  onPlanSelect: (planCode: string) => void;
  planPrices: {
    premium: number;
    enterprise: number;
  };
}

const PricingCard: React.FC<PricingCardProps> = ({
  planData,
  companySubscription,
  subscriptionDppAccess,
  isYearly,
  selectedPlanCode,
  onPlanSelect,
  planPrices,
}) => {
  // Ref to ensure auto-selection runs only once on data load.
  const didAutoSelect = useRef(false);

  // Helper function to determine if a given plan code is selected.
  const isSelected = (planCode: string) => selectedPlanCode === planCode;

  // Handler for manual selection.
  const handlePlanSelect = (planCode: string) => {
    // When a manual change is made, we want to clear the auto-select flag.
    didAutoSelect.current = true;
    onPlanSelect(planCode);
  };

  const handleClick = (planCode: string) => {
    handlePlanSelect(planCode);
  };

  // Auto‑selection effect: Run only once when subscription data loads (or changes).
  useEffect(() => {
    if (subscriptionDppAccess && subscriptionDppAccess.plan_code && !didAutoSelect.current) {
      const autoCode =subscriptionDppAccess.plan_code;
      if (autoCode !== selectedPlanCode) {
     
        onPlanSelect(autoCode);
      }
      didAutoSelect.current = true;
    }
  }, [subscriptionDppAccess, isYearly, onPlanSelect, selectedPlanCode]);

  // Helper to calculate monthly equivalent for an annual plan.
  const monthlyEquivalent = (price: number) => (price / 12).toFixed(2);

  return (
    <>
      {/* BASIC PLAN */}
      <div
        className="pricing-card"
        onClick={() => handleClick(isYearly ? "1Y" : "1")}
      >
        <div className="pricing-card-header">
          <div className="pricing-card-header-btn">Basic</div>
          <div>
            <input
              type="radio"
              name="planSelection"
              className="custom-checkbox"
              checked={isSelected(isYearly ? "1Y" : "1")}
              onChange={() => handlePlanSelect(isYearly ? "1Y" : "1")}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
        <h1 className="heading-text">
          {planData.basicPrice} <span>{planData.basicSubtext}</span>
        </h1>
        {isYearly && <div className="yearly_helper_text">Billed annually</div>}
        <h3 className="pricing-card-heading">
          The ideal introduction to the world of digital product passes - discover the most important features for free.
        </h3>
        {/* For the basic plan, no monthly equivalent calculation is needed */}
        <label
          className={`custom-checkbox-label ${
            isSelected(isYearly ? "1Y" : "1") ? "is_selected" : ""
          }`}
          onClick={(e) => {
            e.stopPropagation();
            handleClick(isYearly ? "1Y" : "1");
          }}
        >
          {isSelected(isYearly ? "1Y" : "1") ? "Current Plan" : "Select plan"}
        </label>
        {/* Basic plan features */}
        <div className="plan_feature_cell">
          <div className="plan_check"></div>
          <div>
            <span>10 </span>Product Models
          </div>
        </div>
        <div className="plan_dashed_divider"></div>
        <div className="plan_features_list">
          <div className="plan_feature_cell"><div>Plan features</div></div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div><span>Unlimited </span>Product Passports</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>Manual Creation</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>Batch Creation</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div><span>1GB </span>Storage</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div><span>10 </span>Product Certificates /mo</div>
          </div>
        </div>
      </div>

      {/* PREMIUM PLAN */}
      <div
        className="pricing-card"
        onClick={() => handleClick(isYearly ? "2Y" : "2")}
      >
        <div className="pricing-card-header">
          <div className="pricing-card-header-btn">Premium</div>
          <div>
            <input
              type="radio"
              name="planSelection"
              className="custom-checkbox"
              checked={isSelected(isYearly ? "2Y" : "2")}
              onChange={() => handlePlanSelect(isYearly ? "2Y" : "2")}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
        <h1 className="heading-text">
          {planData.premiumPrice} <span>{planData.premiumSubtext}</span>
        </h1>
        {isYearly && <div className="yearly_helper_text">Billed annually</div>}
        <h3 className="pricing-card-heading">
          The perfect plan for easy and smooth creation of digital product passports.
          {isYearly && (
            <div className="monthly-equivalent">
              Equivalent to {monthlyEquivalent(planPrices.premium)} € per month
            </div>
          )}
        </h3>
        <label
          className={`custom-checkbox-label ${
            isSelected(isYearly ? "2Y" : "2") ? "is_selected" : ""
          }`}
          onClick={(e) => {
            e.stopPropagation();
            handleClick(isYearly ? "2Y" : "2");
          }}
        >
          {isSelected(isYearly ? "2Y" : "2") ? "Current Plan" : "Select plan"}
        </label>
        {/* Premium plan features */}
        <div className="plan_feature_cell">
          <div className="plan_check"></div>
          <div>
            <span>100 </span>Product Models
          </div>
        </div>
        <div className="plan_dashed_divider"></div>
        <div className="plan_features_list">
          <div className="plan_feature_cell"><div>Everything in Free, plus</div></div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div><span>Unlimited </span>Product Passports</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>CSV Import</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>Scanner Import</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div><span>100GB </span>Storage</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div><span>250 </span>Product Certificates /mo</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>Recycling Report API</div>
          </div>
        </div>
      </div>

      {/* ENTERPRISE PLAN */}
      <div
        className="pricing-card"
        onClick={() => handleClick(isYearly ? "3Y" : "3")}
      >
        <div className="pricing-card-header">
          <div className="pricing-card-header-btn">Enterprise</div>
          <div>
            <input
              type="radio"
              name="planSelection"
              className="custom-checkbox"
              checked={isSelected(isYearly ? "3Y" : "3")}
              onChange={() => handlePlanSelect(isYearly ? "3Y" : "3")}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
        <h1 className="heading-text">
          {planData.enterprisePrice} <span>{planData.enterpriseSubtext}</span>
        </h1>
        {isYearly && <div className="yearly_helper_text">Billed annually</div>}
        <h3 className="pricing-card-heading">
          The ultimate plan for automated creation of digital product passports on a large scale.
          {isYearly && (
            <div className="monthly-equivalent">
              Equivalent to {monthlyEquivalent(planPrices.enterprise)}  € per month
            </div>
          )}
        </h3>
        <label
          className={`custom-checkbox-label ${
            isSelected(isYearly ? "3Y" : "3") ? "is_selected" : ""
          }`}
          onClick={(e) => {
            e.stopPropagation();
            handleClick(isYearly ? "3Y" : "3");
          }}
        >
          {isSelected(isYearly ? "3Y" : "3") ? "Current Plan" : "Select plan"}
        </label>
        {/* Enterprise plan features */}
        <div className="plan_feature_cell">
          <div className="plan_check"></div>
          <div>
            <span>Unlimited </span>Product Models
          </div>
        </div>
        <div className="plan_dashed_divider"></div>
        <div className="plan_features_list">
          <div className="plan_feature_cell"><div>Everything in Premium, plus</div></div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>
              <span>Unlimited </span>Product Passports
            </div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>ERP Import</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>
              <span>500GB </span>Storage
            </div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>
              <span>1000 </span>Product Certificates /mo
            </div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>Company Certificate incl.</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PricingCard;
