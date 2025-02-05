import "../../styles/custom-plans.css";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from 'react-redux';
import Link from "next/link";
import { setMonthlyPlan, setYearlyPlan } from "@/redux/plan/planSlice";
import { RootState } from "@/redux/store";


const YearlyPricingCard =()=>{
  const dispatch = useDispatch();
  const pricingActiveTab = useSelector((state: RootState) => state.plan.pricingActiveTab);
  const subscriptionDppAccess = useSelector((state: RootState) => state.plan.subscriptionDppAccess);
 const selectedPlan = useSelector((state: RootState) => state.plan.yearlyPlan.selectedPlan);

   const handlePlanSelect = (plan: string) => {
    dispatch(setYearlyPlan({ selectedPlan: plan }));
  };

  const isSelected = (planCode: string) => {
    const currentPlanCode = subscriptionDppAccess?.plan_code;
    const isYearly = subscriptionDppAccess?.interval_unit === "year";
    return currentPlanCode === planCode && isYearly;
  };
 useEffect(() => {
    if (subscriptionDppAccess?.plan_code) {
      const plan = parseInt(subscriptionDppAccess.plan_code);
      if (pricingActiveTab === 0) {
        dispatch(setMonthlyPlan({ selectedPlan: plan }));
      } else {
        dispatch(setYearlyPlan({ selectedPlan: plan }));
      }
    }
  }, [subscriptionDppAccess?.plan_code, pricingActiveTab, dispatch]);

  return (
    <>
    <div className="pricing-card">
        <div className="pricing-card-header">
          <div className="pricing-card-header-btn">Basic</div>
          <div>
            <input
              type="radio"
              id="customCheckbox-basic"
              className="custom-checkbox"
             checked={isSelected('1')}
              onChange={() => handlePlanSelect('1')}
            />
          </div>
        </div>
        <h1 className="heading-text">Free <span>/forever</span></h1>
        <div className="yearly_helper_text">Billed annually</div>

        <h3 className="pricing-card-heading">
          The ideal introduction to the world of digital product passes - discover the most important features for free.
        </h3>
        <label
          htmlFor="customCheckbox-basic"
          className={`custom-checkbox-label ${selectedPlan === 1 ? 'is_selected' : ''}`}
        >
          {selectedPlan === 1 ? 'Selected' : 'Select plan'}
        </label>

        <div className="plan_feature_cell">
          <div className="plan_check"></div>
          <div><span>10 </span>Product Models</div>
        </div>
        <div className="plan_dashed_divider"></div>
        <div className="plan_features_list">
          <div className="plan_feature_cell">
            <div>Plan features</div>
          </div>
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
      <div className="pricing-card">
        <div className="pricing-card-header">
          <div className="pricing-card-header-btn">Premium</div>
          <div>
            <input
              type="radio"
              id="customCheckbox-premium"
              className="custom-checkbox"
              checked={isSelected('2')}
              onChange={() => handlePlanSelect('2')}
            />
          </div>
        </div>
        <div style={{ marginTop: "49px", marginBottom: "24px" }}>
          <h1 className="heading-text">24,90 € <span>/mo</span></h1>
          <div className="yearly_helper_text">Billed annually</div>
        </div>
        <h3 className="pricing-card-heading">
          The perfect plan for easy and smooth creation of digital product passports.
        </h3>
        <label htmlFor="customCheckbox-premium" className={`custom-checkbox-label ${selectedPlan === '2Y' ? 'is_selected' : ''}`}>{selectedPlan === '2Y' ? 'Selected' : 'Select plan'}</label>
        <div className="plan_feature_cell">
          <div className="plan_check"></div>
          <div><span>100 </span>Product Models</div>
        </div>
        <div className="plan_dashed_divider"></div>
        <div className="plan_features_list">
          <div className="plan_feature_cell">
            <div>Everything in Free, plus</div>
          </div>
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
      <div className="pricing-card">
        <div className="pricing-card-header">
          <div className="pricing-card-header-btn">Enterprise</div>
          <div>
            <input
              type="radio"
              id="customCheckbox-enterprise"
              className="custom-checkbox"
               checked={isSelected('3')}
              onChange={() => handlePlanSelect('3')}
            />
          </div>
        </div>
        <div style={{ marginTop: "46px", marginBottom: "24px" }}>
          <h1 className="heading-text">58,33 € <span>/mo</span></h1>
          <div className="yearly_helper_text">Billed annually</div>
        </div>
        <h3 className="pricing-card-heading">
          The ultimate plan for automated creation of digital product passports on a large scale.
        </h3>
        <label
          htmlFor="customCheckbox-enterprise"
          className={`custom-checkbox-label ${selectedPlan === '3Y' ? 'is_selected' : ''}`}
        >{selectedPlan === '3Y' ? 'Selected' : 'Select plan'}</label>
        <div className="plan_feature_cell">
          <div className="plan_check"></div>
          <div><span>Unlimited </span>Product Models</div>
        </div>
        <div className="plan_dashed_divider"></div>
        <div className="plan_features_list">
          <div className="plan_feature_cell">
            <div>Everything in Premium, plus</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div><span>Unlimited </span>Product Passports</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>ERP Import</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div><span>500GB </span>Storage</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div><span>1000 </span>Product Certificates /mo</div>
          </div>
          <div className="plan_feature_cell">
            <div className="plan_check"></div>
            <div>Company Certificate incl.</div>
          </div>
        </div>
      </div>
   </>
  );
}

export default YearlyPricingCard;