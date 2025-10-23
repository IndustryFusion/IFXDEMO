
import { Button } from "primereact/button";
import "../../styles/sidebar1.css";
import "../../styles/subscribe-card.css";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import {
  cancelZohoSubscriptionBySubscriptionID,
  formatDate,
  reactivateZohoSubscriptionBySubscriptionID,
} from "@/utility/setting";
import debounce from 'lodash.debounce';
import throttle from 'lodash.throttle';
import { showToast } from "@/utility/toast";
import { Toast } from "primereact/toast";
import PlanLimits from "../dashboard/plan-limits";
import { useTranslation } from "next-i18next";
import { Message } from "primereact/message";

interface CompanySubscription {
  current_term_ends_at?: string;
  subscription_id?: string;
  status?: string;
  next_billing_at:string | null;
}

interface SubscriptionDppAccess {
  plan_code?: string;
  plan_cost?: number;
  company_cert_valid_till?: string;
  company_cert_addon_cost?: number;
  product_cert_addon_cost?: number;
  addon_storage_cost?: number;
  product_cert_base_limit?: number;
  product_cert_base_remaining?: number;
  product_cert_addon_limit?: number;
  product_cert_addon_remaining?: number;
  asset_series_base_limit?: number;
  asset_series_base_remaning?: number;
  dpp_base_storage_limit?: number;
  dpp_base_storage_remaining?: number;
  addon_storage_limit?: number;
  addon_storage_remaining?: number;
  interval_unit:string
}

interface LiveSubscribeCardProps {
  companySubscription: CompanySubscription | null;
  subscriptionDppAccess: SubscriptionDppAccess | null;
}

const LiveSubscribeCard: React.FC<LiveSubscribeCardProps> = ({
  companySubscription,
  subscriptionDppAccess,
}) => {
  const current_term_ends_at = companySubscription?.current_term_ends_at || "--";
  const planCost = subscriptionDppAccess?.plan_cost || 0;
  const formattedDateCompanySubscription = formatDate(current_term_ends_at);

  const next_billing_at = companySubscription?.next_billing_at || null;
  const [subscriptionStatus, setSubscriptionStatus] = useState<string | null>(
    null
  );
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const addonImages: Record<string, string> = {
    "Product Certificates": "/product_certificate.svg",
    "Company Certificate": "/company_certificate.svg",
    Storage: "/storage.svg",
  };
  const { t } = useTranslation(["settings"]);
  const router = useRouter();
  const toast = useRef<Toast>(null);
  const intervalUnit = subscriptionDppAccess?.interval_unit;
  const intervalText = intervalUnit === "months" ? "/mo" : "/yr";
  useEffect(() => {
    if (companySubscription !== null) {
      getCurrentSubscriptionStatus();
      handlePlanSelection();
    }
  }, [companySubscription]);

  const handlePlanSelection = () => {
    const planCode = subscriptionDppAccess?.plan_code;
    switch (planCode) {
      case "1":
        setSelectedPlan("Free Plan");
        break;
      case "2":
        setSelectedPlan("Premium Plan");
        break;
      case "3":
        setSelectedPlan("Enterprise Plan");
        break;
      case "1Y":
        setSelectedPlan("Free Plan");
        break;
      case "2Y":
        setSelectedPlan("Premium Plan");
        break;
      case "3Y":
        setSelectedPlan("Enterprise Plan");
        break;
      default:
        setSelectedPlan("Unknown Plan");
    }
  };

  const getCurrentSubscriptionStatus = () => {
    if (companySubscription?.status === "live") {
      setSubscriptionStatus("active");
    } else if (companySubscription?.status === "non_renewing") {
      setSubscriptionStatus("non_renewing");
    } else if (companySubscription?.status === "cancelled") {
      setSubscriptionStatus("inactive");
    } else {
      setSubscriptionStatus(null);
    }
  };

  const handleNavigate = () => {
    router.push(
      {
        pathname: "/update-plan",
        query: { from: 'plan-settings' }, 
      },
      undefined,
      {
        shallow: true,
        state: {
          company_subscription: companySubscription,
          subscription_dpp_access: subscriptionDppAccess,
        },
      }
    );
  };

  const handleActivationZohoSubscription = throttle(async () => {
    if (
      subscriptionStatus !== null &&
      subscriptionStatus !== "active" &&
      companySubscription?.subscription_id
    ) {
      try {
        const response = await reactivateZohoSubscriptionBySubscriptionID(
          companySubscription.subscription_id
        );
        if (response?.status === 201) {
          showToast(toast, "success", "Success", response.data.message);
        }
      } catch (error: any) {
        if (error.response?.data?.statusCode === 400) {
          showToast(
            toast,
            "error",
            "Error",
            "You have made too many requests continuously. Please refresh after sometime."
          );
        } else {
          showToast(
            toast,
            "error",
            "Error",
            error.response?.data?.message || "Something went wrong."
          );
        }
      }
    }
  }, 1000);

  const handleCancellationZohoSubscription = debounce(async () => {
    if (
      subscriptionStatus !== null &&
      subscriptionStatus === "active" &&
      companySubscription?.subscription_id
    ) {
      try {
        const response = await cancelZohoSubscriptionBySubscriptionID(
          companySubscription.subscription_id
        );
        if (response?.status === 201) {
          showToast(toast, "success", "Success", response.data.message);
        }
      } catch (error: any) {
        if (error.response?.data?.statusCode === 400) {
          showToast(
            toast,
            "error",
            "Error",
            "You have made too many requests continuously. Please refresh after sometime."
          );
        } else {
          showToast(
            toast,
            "error",
            "Error",
            error.response?.data?.message || "Something went wrong."
          );
        }
      }
    }
  }, 500);

  const productModelLimit = subscriptionDppAccess?.asset_series_base_limit || 0;
  const productModelRemaining =
    subscriptionDppAccess?.asset_series_base_remaning || 0;
  const productModelUsed = productModelLimit - productModelRemaining;
  const productModelUsedPercent =
    productModelLimit > 0
      ? (productModelUsed / productModelLimit) * 100
      : 0;


  const storageLimit = subscriptionDppAccess?.dpp_base_storage_limit || 0;
  const storageRemaining =
    subscriptionDppAccess?.dpp_base_storage_remaining || 0;
  const storageUsed = storageLimit - storageRemaining;
  const storageUsedPercent =
    storageLimit > 0 ? (storageUsed / storageLimit) * 100 : 0;

  const addonStorageLimit = subscriptionDppAccess?.addon_storage_limit || 0;
  const addonStorageRemaining = subscriptionDppAccess?.addon_storage_remaining || 0;
  const addonStorageUsed = addonStorageLimit - addonStorageRemaining;
  const addonStorageUsedPercent =
    addonStorageLimit > 0 ? (addonStorageUsed / addonStorageLimit) * 100 : 0;


  const productCertLimit = subscriptionDppAccess?.product_cert_base_limit || 0;
  const productCertRemaining =
    subscriptionDppAccess?.product_cert_base_remaining || 0;
  const productCertUsed = productCertLimit - productCertRemaining;
  const productCertUsedPercent =
    productCertLimit > 0
      ? (productCertUsed / productCertLimit) * 100
      : 0;

  const productCertAddonLimit = subscriptionDppAccess?.product_cert_addon_limit || 0;
  const productCertAddonRemaining =
    subscriptionDppAccess?.product_cert_addon_remaining || 0;
  const productCertAddonUsed = productCertAddonLimit - productCertAddonRemaining;
  const productCertAddonUsedPercent =
    productCertAddonLimit > 0
      ? (productCertAddonUsed / productCertAddonLimit) * 100
      : 0;

  return (
    <div className="subscribe-card-container">
      <Toast ref={toast} />
        {next_billing_at===null && (
          <Message
            severity="warn"
            text={`Subscription is non_renewing and will be in active on ${formattedDateCompanySubscription}.`}
            className="mt-3 "
          />
        )}
      <div className="flex justify-content-between align-items-center" style={{paddingBlock: "10px"}}>
        <div>
          <h3 className="subscribe-card-heading">{t("current_plan")}</h3>
        </div>
        <div className="live_subscription_action_buttons">
          <Button
            onClick={() => router.push({ pathname: "/manage-plans", query: { from: 'plan-settings' } })}
            className="subscribe-card-btn mr-3 sub-shadow"
          >
            {t("manage_plan")}
            <img
              src="/time-schedule.svg"
              alt="manage-plan-img"
              className="ml-2"
            />
          </Button>
          <Button onClick={handleNavigate} className="subscribe-card-btn mr-3 update-plan">
            {t("update_plan")}
            <img
              src="/time-schedule.svg"
              alt="manage-plan-img"
              className="ml-2"
            />
          </Button>
          <Button
            className="subscribe-card-btn-reactivate mr-3"
            disabled={companySubscription?.status =='live'}
            tooltip={companySubscription?.status =='live' ? "You already have an active subscription" : undefined}
            tooltipOptions={{ position: "bottom", showOnDisabled: true }}
            onClick={handleActivationZohoSubscription}
          >
             {t("reactive_sub")}
           <img
              src="/settings/activate_subscription.svg"
              className="billing_refresh_icon ml-2"
              width={20}
              height={20}
              alt=""
            />
          </Button>
          <Button
            className="mr-5 subscribe-card-btn cancel-sub"
            disabled={companySubscription?.status !=='live'}
            tooltip={companySubscription?.status !=='live' ? "You don't have an active subscription" : undefined}
            tooltipOptions={{ position: "bottom", showOnDisabled: true }}
            onClick={handleCancellationZohoSubscription}
          >
              {t("cancel_sub")}
            <img
              src="/stop-circle.svg"
              alt="cancel-subscription"
              className="ml-2"
            />
          </Button>
        </div>
      </div>
      <div className="flex gap-7 subscribe-card-content">
        <div className="subscribe-card">
          <div className="flex justify-content-between align-items-center">
            <div>
              <h5 className="subscribe-card-text">{selectedPlan || "--"}</h5>
              <span className="m-0 subscribe-card-value">{planCost} € </span>
              <span className="subscribe-card-span"> {intervalText}</span>
              <div className="flex align-items-center renew-date">
                <img src="/calendar.svg" alt="calendar" className="mr-2" />
                <p>
                {t("sub_renews")} {formattedDateCompanySubscription}
                </p>
              </div>
            </div>
            {subscriptionStatus === "active" && (
              <div className="active-container">
                <img src="/plan-active.svg" alt="active-icon" />
                <span>{t("active")}</span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5">
          <img
            src="/subscribe-card-divider.svg"
            alt="subscribe-card-divider"
          />
        </div>

        <div className="subscribe-card">
          <h5 className="subscribe-card-text">Addons</h5>
          <div>
            {["Company Certificate", "Product Certificates", "Storage"].map(
              (addonName) => {
                const cost =
                  addonName === "Company Certificate"
                    ? subscriptionDppAccess?.company_cert_addon_cost || 0
                    : addonName === "Product Certificates"
                    ? subscriptionDppAccess?.product_cert_addon_cost || 0
                    : subscriptionDppAccess?.addon_storage_cost || 0;

                return (
                  <div
                    key={addonName}
                    className="flex justify-content-between subscribe-addon-container"
                  >
                    <div className="subscribe-addon-content">
                      <img
                        src={addonImages[addonName] || "/default-image.svg"}
                        alt={`${addonName
                          .toLowerCase()
                          .replace(/\s+/g, "-")}-img`}
                      />
                      <span className="subscribe-addon-text">{addonName}</span>
                    </div>
                    <div>
                      <span className="subscribe-addon-text">
                        {cost.toFixed(2) + "€"}
                      </span>
                      <span className="subscribe-card-span">
                        {addonName === "Company Certificate" ? "/yr" : "/mo"}
                      </span>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </div>

      <div className="usage-container">
        <div>
          <h3 className="subscribe-card-heading">{t("your_limits")}</h3>
          <p className="mt-0 subscribe-card-subtext">
            {t("renew_msg_monthly")}
          </p>
        </div>
        
        <PlanLimits/>
        {/* <div className="flex gap-6">
          <div className="usage-card">
            <div className="flex">
              <img src="/product_model.svg" alt="product_model-img" />
              <div className="limit-card-title">
                <p className="subscribe-addon-text">Product Models</p>
                <img
                  src="/information-circle-1.svg"
                  alt="information-circle-1"
                />
              </div>
            </div>
            <div className="limit-card-body">
              <span className="primary-text">
                {subscriptionDppAccess?.asset_series_base_remaning || 0}
              </span>
              <span className="secondary-text"> of </span>
              <span className="primary-text">
                {subscriptionDppAccess?.asset_series_base_limit || 0}
              </span>
              <span className="secondary-text"> remaining </span>
            </div>
            <div className="addon-progress_bar_container">
              <div
                className="addon-progress_bar_fill"
                style={{
                  width: `${productModelUsedPercent.toFixed(2)}%`,
                }}
              ></div>
            </div>
          </div>

          <div className="usage-card">
            <div className="flex">
              <img src="/storage.svg" alt="storage-img" />
              <div className="limit-card-title">
                <p className="subscribe-addon-text">Storage</p>
                <img src="/information-circle-1.svg" alt="information-circle-1" />
              </div>
            </div>
            <div className="addon_limit_wrapper">
              <div className="addon_title">Base limit</div>
              <div className="limit-card-body">
                <span className="primary-text">
                  {subscriptionDppAccess?.dpp_base_storage_remaining || 0}
                </span>
                <span className="secondary-text"> GB of </span>
                <span className="primary-text">
                  {subscriptionDppAccess?.dpp_base_storage_limit || 0}
                </span>
                <span className="secondary-text"> GB remaining </span>
              </div>
              <div className="addon-progress_bar_container">
                <div
                  className="addon-progress_bar_fill"
                  style={{
                    width: `${storageUsedPercent.toFixed(2)}%`,
                  }}
                ></div>
              </div>
            </div>
            <div>
              <div className="addon_title">Add on limit</div>
              <div className="limit-card-body">
                <span className="primary-text">
                  {subscriptionDppAccess?.addon_storage_remaining || 0}
                </span>
                <span className="secondary-text"> GB of </span>
                <span className="primary-text">
                  {subscriptionDppAccess?.addon_storage_limit || 0}
                </span>
                <span className="secondary-text"> GB remaining </span>
                {subscriptionDppAccess && !subscriptionDppAccess.storage_addon && (
                  <div className="plan_limit_attention_group is_blue">
                    <img src="/dashboard-collapse/addon_icon.svg" width={16} height={16} alt="addon icon" />
                    Buy more storage
                  </div>
                )}
              </div>
              <div className="addon-progress_bar_container">
                <div
                  className="addon-progress_bar_fill"
                  style={{
                    width: `${addonStorageUsedPercent.toFixed(2)}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-6">
          <div className="usage-card">
            <div className="flex">
              <img src="/product_certificate.svg" alt="product_certificate" />
              <div className="limit-card-title">
                <p className="subscribe-addon-text">Product Certificates</p>
                <img src="/information-circle-1.svg" alt="information-circle-1" />
              </div>
            </div>
            <div className="addon_limit_wrapper">
              <div className="addon_title">Base limit</div>
              <div className="limit-card-body">
                <span className="primary-text">
                  {subscriptionDppAccess?.product_cert_base_remaining || 0}
                </span>
                <span className="secondary-text"> of </span>
                <span className="primary-text">
                  {subscriptionDppAccess?.product_cert_base_limit || 0}
                </span>
                <span className="secondary-text"> remaining </span>
              </div>
              <div className="addon-progress_bar_container">
                <div
                  className="addon-progress_bar_fill"
                  style={{
                    width: `${productCertUsedPercent.toFixed(2)}%`,
                  }}
                ></div>
              </div>
            </div>
            <div>
              <div className="addon_title">Add on limit</div>
              <div className="limit-card-body">
                <span className="primary-text">
                  {subscriptionDppAccess?.product_cert_addon_remaining || 0}
                </span>
                <span className="secondary-text"> of </span>
                <span className="primary-text">
                  {subscriptionDppAccess?.product_cert_addon_limit || 0}
                </span>
                <span className="secondary-text"> remaining </span>
                {subscriptionDppAccess && !subscriptionDppAccess.product_cert_addon && (
                  <div className="plan_limit_attention_group is_blue">
                    <img src="/dashboard-collapse/addon_icon.svg" width={16} height={16} alt="addon icon" />
                    Buy more certificates
                  </div>
                )}
              </div>
              <div className="addon-progress_bar_container">
                <div
                  className="addon-progress_bar_fill"
                  style={{
                    width: `${productCertAddonUsedPercent.toFixed(2)}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
          <div className="usage-card">
            <div className="flex">
              <img src="/company_certificate.svg" alt="company_certificate" />
              <div className="limit-card-title">
                <p className="subscribe-addon-text">Company Certificate</p>
                <img src="/information-circle-1.svg" alt="information-circle-1" />
              </div>
            </div>
            <div className="flex justify-content-between">
              <div className="flex">
                <div className="success-text-container">
                  <p className="success-text mb-0">Successfully issued</p>
                  <p className="secondary-text mt-0">
                    Valid until {formatedCompanyCertificateValidityDate}
                  </p>
                </div>
              </div>
              <p className="m-0 mt-6 manage-cert-link">Manage Certificates</p>
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default LiveSubscribeCard;