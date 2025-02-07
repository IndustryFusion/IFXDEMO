import React, { useEffect, useRef, useState } from "react";
import "../../styles/custom-plans.css";
import axios from "axios";
import { Toast } from "primereact/toast";
import { showToast } from "@/utility/toast";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { formattedValue } from "@/utility/pricing-util";
import { Button } from "primereact/button";
import { Message } from "primereact/message";
import { useRefreshContext } from "@/utility/refresh-provider";
import { usePaymentContext } from "@/utility/payment-context";
import { updateZohoSubscription } from '@/utility/auth';
import {
  createFreeSubscription,
  updateFreeSubscription,
  createSubscriptionAndReturnUrl,
  getCompanyDetailsByIfricId,
} from "@/utility/auth";
import { getAccessGroup } from "@/utility/indexed-db";


interface CompanySubscription {
  plan_code: string;
  current_term_ends_at?: string;
  subscription_id?: string;
  status?: string;
}

interface SubscriptionDppAccess {

  storage_addon?: boolean; 
  addon_storage_limit?: number;
  addon_storage_cost?: number;

  product_cert_addon?: boolean;
  product_cert_addon_limit?: number;
  product_cert_addon_cost?: number;

  company_cert_addon?: boolean;
  company_cert_addon_cost?: number;

  plan_code?: string;
  plan_cost?: number;
  company_cert_valid_till?: string;

}

interface AddonSelection {
  addon_code: string;
  addon_quantity: string;
  addon_amount: number;
  addon_checked: boolean;
}

interface AddonSelections {
  selectedProductCertificates: AddonSelection;
  selectedStorage: AddonSelection;
  selectedCompanyCertificates: AddonSelection;
}

interface UpdatePlanSummaryProps {
  companySubscription: CompanySubscription | null;
  subscriptionDppAccess: SubscriptionDppAccess | null;
  addonSelections: AddonSelections;
  selectedPlanCode: string;
  isYearly: boolean;
}

type Data = {
  customer_id: string;
  plan: {
    plan_code: string;
    quantity: number;
    billing_cycles: number;
    trial_days: number;
    exclude_setup_fee: boolean;
  };
  addons: {
    addon_code: string;
    quantity: string;
  }[];
};

const UpdatePlanSummary: React.FC<UpdatePlanSummaryProps> = ({
  companySubscription,
  subscriptionDppAccess,
  addonSelections,
  selectedPlanCode,
  isYearly,
}) => {
  const toast = useRef<Toast>(null);


  const [messageInfo, setMessageInfo] = useState<{
    severity: "success" | "error" | undefined;
    text: string;
  }>({ severity: undefined, text: "" });


  const [planSummaryValues, setPlanSummaryValues] = useState<any[]>([]);


  const [groupName, setGroupName] = useState("");


  const { triggerRefresh } = useRefreshContext();
  const { setPaymentTabOpened } = usePaymentContext();

 
  const [customerSubscribeId, setCustomerSubscribeId] = useState<string>("");
  const [isInitialized, setIsInitialized] = useState(false);
  const [initialValues, setInitialValues] = useState<{planCode: string | null;storage: boolean;storageLimit: number | null; productCert: boolean; productCertLimit: number | null; companyCert: boolean; } | null>(null);
  const VAT_RATE = 0.19; 
  const tooltipContent = "You don't have access !";

  const today = new Date();
  const oneMonthFromToday = new Date();
  oneMonthFromToday.setMonth(today.getMonth() + 1);
  const oneYearFromToday = new Date();
  oneYearFromToday.setFullYear(today.getFullYear() + 1);

  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${day}-${month}-${year}`;
  };

  const fetchInitialData = async () => {
    try {
      const accessGroupData = await getAccessGroup();
      const gName = accessGroupData?.access_group_Ifric_Dashboard?.group_name.toLowerCase();
      setGroupName(gName || "");
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        showToast(toast, "error", "Error", error.response?.data?.message);
      } else {
        showToast(toast, "error", "Error", "Failed to fetch initial data");
      }
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);


  const getPlanName = (planCode?: string): string => {
    switch (planCode) {
      case "1":
      case "1Y":
        return `Free Plan (${isYearly ? "Yearly" : "Monthly"})`;
      case "2":
      case "2Y":
        return `Premium Plan (${isYearly ? "Yearly" : "Monthly"})`;
      case "3":
      case "3Y":
        return `Enterprise Plan (${isYearly ? "Yearly" : "Monthly"})`;
      default:
        return "Free Plan";
    }
  };


  const getPlanCost = (): number => {
    if (isYearly) {
      switch (selectedPlanCode) {
        case "1Y":
          return 0;
        case "2Y":
          return 299.9;
        case "3Y":
          return 699.9;
        default:
          return 0;
      }
    } else {
      switch (selectedPlanCode) {
        case "1":
          return 0;
        case "2":
          return 29.9;
        case "3":
          return 69.9;
        default:
          return 0;
      }
    }
  };


  const monthlyEquivalent = (annualPrice: number): string => {
    return (annualPrice / 12).toFixed(2);
  };


  useEffect(() => {
    const basePlanCost = getPlanCost();
    const baseRow = {
      item: getPlanName(selectedPlanCode),
      quantity: 1,
      rate: basePlanCost,
      planDuration: isYearly ? "yearly" : "monthly",
    };

    const addonRows: any[] = [];
    const { selectedStorage, selectedProductCertificates, selectedCompanyCertificates } = addonSelections;


    if (selectedStorage?.addon_checked) {
      addonRows.push({
        item: "Storage",
        quantity: parseInt(selectedStorage.addon_quantity) || 0,
        rate: selectedStorage.addon_amount || 0,
      });
    }

    if (selectedProductCertificates?.addon_checked) {
      addonRows.push({
        item: "Product Certificates",
        quantity: parseInt(selectedProductCertificates.addon_quantity) || 0,
        rate: selectedProductCertificates.addon_amount || 0,
      });
    }

    if (selectedCompanyCertificates?.addon_checked) {
      addonRows.push({
        item: "Company Certificates",
        quantity: 1,
        rate: selectedCompanyCertificates.addon_amount || 0,
      });
    }

    setPlanSummaryValues([baseRow, ...addonRows]);
  }, [addonSelections, selectedPlanCode, isYearly]);

  const planSummaryColumnConfig = [
    {
      header: () => <p className="m-0">Item &amp; Description</p>,
      field: "item",
      body: (rowData: any) => (
        <>
          <p className="m-0">{rowData.item}</p>
          {rowData.item.includes("Plan") && (
            <p className="m-0 plan-subtext">
              Charges for this duration (from {formatDate(today)} to{" "}
              {rowData.planDuration === "yearly"
                ? formatDate(oneYearFromToday)
                : formatDate(oneMonthFromToday)}
              )
            </p>
          )}
        </>
      ),
      columnKey: "item",
      sortable: true,
    },
    {
      header: () => <p className="m-0">Qty</p>,
      field: "quantity",
      body: (rowData: any) => {
        const unitMapping: { [key: string]: string } = {
          Storage: "GB",
          "Product Certificates": "Certificates",
          "Company Certificates": "Certificate",
        };
        return (
          <>
            {rowData.quantity} {unitMapping[rowData.item] || ""}
          </>
        );
      },
      columnKey: "quantity",
      sortable: true,
      style: { width: "160px" },
    },
    {
      header: () => <p className="m-0">Rate</p>,
      field: "rate",
      body: (rowData: any) => (
        <>
          {formattedValue(rowData.rate)} €
          {rowData.item.includes("Plan") && isYearly && rowData.rate > 0 && (
            <div className="monthly-equivalent">
            </div>
          )}
        </>
      ),
      columnKey: "rate",
      sortable: true,
      style: { width: "180px",margin:"0" },
    },
  ];

  
  const calculateSubTotal = (): number => {
    return planSummaryValues.reduce((acc, row) => acc + (parseFloat(row.rate) || 0), 0);
  };
  const calculateVAT = (subtotal: number): number => subtotal * VAT_RATE;
  const calculateTotal = (): number => {
    const subtotal = calculateSubTotal();
    return subtotal + calculateVAT(subtotal);
  };

  const subtotal = calculateSubTotal();
  const vat = calculateVAT(subtotal);
  const total = calculateTotal();

 
  const showMessage = (severity: "success" | "error", text: string) => {
    setMessageInfo({ severity, text });
  };


  const isFreePlan = selectedPlanCode === "1" || selectedPlanCode === "1Y";
  const allAddonsUnchecked =
    !addonSelections.selectedStorage.addon_checked &&
    !addonSelections.selectedProductCertificates.addon_checked &&
    !addonSelections.selectedCompanyCertificates.addon_checked;


  // const updateFreeSubscriptionZoho = async () => {
  //   try {
  //     if (customerSubscribeId) {
  //       const response = await updateFreeSubscription(customerSubscribeId, selectedPlanCode);
  //       const subscriptionMsg = response?.data;
  //       if (subscriptionMsg?.status === 201) {
  //         showMessage("success", subscriptionMsg.message);
  //       }
  //     }
  //   } catch (error: any) {
  //     console.error("error creating free subscription", error);
  //     showToast(toast, "error", "Error", error?.response?.data?.message || "Error creating free subscription");
  //   }
  // };


  const createFreeSubscriptionZoho = async () => {
    try {
      if (customerSubscribeId) {
        const response = await createFreeSubscription(customerSubscribeId, selectedPlanCode);
        const subscriptionMsg = response?.data;
        if (subscriptionMsg?.status === 201) {
          showMessage("success", subscriptionMsg.message);
        }
      }
    } catch (error: any) {
      showToast(toast, "error", "Error", error?.response?.data?.message || "Error creating free subscription");
    }
  };

  useEffect(() => {
    if (companySubscription && subscriptionDppAccess && !isInitialized) {
      const timer = setTimeout(() => {
        setInitialValues({
          planCode: selectedPlanCode, 
          storage: !!subscriptionDppAccess.storage_addon,
          storageLimit: subscriptionDppAccess.addon_storage_limit || null,
          productCert: !!subscriptionDppAccess.product_cert_addon,
          productCertLimit: subscriptionDppAccess.product_cert_addon_limit || null,
          companyCert: !!subscriptionDppAccess.company_cert_addon
        });
        setIsInitialized(true);
      }, 200); 

      return () => clearTimeout(timer);
    }
  }, [companySubscription, subscriptionDppAccess, selectedPlanCode, isInitialized]);


  const hasChanges = (): boolean => {
    if (!isInitialized || !initialValues) {
      return false;
    }
    const hasPlanChanged = initialValues.planCode !== selectedPlanCode;
    const hasStorageChanged = initialValues.storage !== addonSelections.selectedStorage.addon_checked ||
      (addonSelections.selectedStorage.addon_checked && 
      initialValues.storageLimit?.toString() !== addonSelections.selectedStorage.addon_quantity);

    const hasProductCertChanged = initialValues.productCert !== addonSelections.selectedProductCertificates.addon_checked ||
      (addonSelections.selectedProductCertificates.addon_checked && 
      initialValues.productCertLimit?.toString() !== addonSelections.selectedProductCertificates.addon_quantity);

    const hasCompanyCertChanged = initialValues.companyCert !== addonSelections.selectedCompanyCertificates.addon_checked;

    return hasPlanChanged || hasStorageChanged || hasProductCertChanged || hasCompanyCertChanged;
  };

  const handleUpdateSubscribe = async () => {
    try {
      // if (isFreePlan && allAddonsUnchecked && companySubscription?.subscription_id !== null) {
      //   await updateFreeSubscriptionZoho();
      //   showToast(toast, "success", "Success", "Subscription updated successfully");
      //   triggerRefresh(1000);
      // }
      if (isFreePlan && allAddonsUnchecked && companySubscription?.subscription_id === null) {
        await createFreeSubscriptionZoho();
        showToast(toast, "success", "Success", "Subscription created successfully");
        triggerRefresh(5000);
      }
      else if (companySubscription?.subscription_id) {
        const data: Data = {
          customer_id: customerSubscribeId,
          plan: {
            plan_code: selectedPlanCode,
            quantity: 1,
            billing_cycles: -1,
            trial_days: 0,
            exclude_setup_fee: false,
          },
          addons: [],
        };

        if (addonSelections.selectedStorage.addon_checked) {
          const quantity = parseInt(addonSelections.selectedStorage.addon_quantity);
          if (!isNaN(quantity) && quantity > 0) {
            data.addons.push({
              addon_code: "A1",
              quantity: quantity.toString(),
            });
          }
        }

        if (addonSelections.selectedProductCertificates.addon_checked) {
          const quantity = parseInt(addonSelections.selectedProductCertificates.addon_quantity);
          if (!isNaN(quantity) && quantity > 0) {
            data.addons.push({
              addon_code: "A2",
              quantity: quantity.toString(),
            });
          }
        }

        if (addonSelections.selectedCompanyCertificates.addon_checked) {
          data.addons.push({
            addon_code: "A3",
            quantity: "1",
          });
        }

        try {

          const subscription_data = {
            subscription_id: companySubscription.subscription_id,
            plan: {
              plan_code: selectedPlanCode,
              quantity: 1,
            },
            addons: data.addons.map((addon) => ({
              addon_code: addon.addon_code,
              quantity: parseInt(addon.quantity),
            })),
          };
  
          const response = await updateZohoSubscription(subscription_data);

          if (response?.data.status === 204) {
            showMessage("success", "Subscription updated successfully.");
            triggerRefresh(1000);
          }

          if (response) {
            window.open(response.data.url, "_blank");
            setPaymentTabOpened(true);
          }
        } catch (error: any) {
          showToast(
            toast,
            "error",
            "Error",
            error?.response?.data?.message || "Subscription process error"
          );
        }
      }
    } catch (error: any) {
      showToast(
        toast,
        "error",
        "Error",
        error?.response?.data?.message || "Subscription process failed"
      );
    }
  };

  const fetchCompanyDetails = async () => {
    try {
      const userIndexedDb = await getAccessGroup();
      if (!userIndexedDb?.company_ifric_id) {
        showToast(toast, "error", "Error", "No company_ifric_id found");
        return;
      }
      const response = await getCompanyDetailsByIfricId(userIndexedDb.company_ifric_id);
      const companyData = response?.data?.[0];
    
      if (companyData?.zsub_customer_id) {
        setCustomerSubscribeId(companyData.zsub_customer_id);
      } else {
        showToast(toast, "error", "Error", "Invalid company data received");
      }
    } catch (err: any) {
      const errorMsg = axios.isAxiosError(err) && err.response
        ? err.response.data.message
        : "Failed to fetch company details";
      showToast(toast, "error", "Error", errorMsg);
    }
  };

  useEffect(() => {
   
    fetchCompanyDetails();
  }, []);

  return (
    <div className="plan-summary-container">
      <Toast ref={toast} />
      <h2 className="plan-summary-heading">Your Plan Summary</h2>
      <div className="relative w-full">
        <DataTable
          value={planSummaryValues}
          className="plan-summary-table"
          tableStyle={{ width: "100%", overflow: "auto" }}
        >
          {planSummaryColumnConfig.map((col) => (
            <Column key={col.columnKey} {...col} />
          ))}
        </DataTable>

      {/* Summary for total, VAT, etc. */}
        <div className="flex justify-content-end">
          <div className="summary-container1">
            <div className="flex justify-between items-center plan-total-text1">
              <p>Total</p>
              <p className="total-text1">{formattedValue(total)} €</p>
            </div>
            <div style={{ marginTop: "1rem" }}>
              <p>Standard VAT Rate of 19% might be applicable.</p>
            </div>
            <div className="flex justify-between items-center plan-total-text" style={{ marginTop: "1rem" }}>
              <p>Balance Due</p>
              <p className="balnace-due-text1">{formattedValue(total)} €</p>
            </div>
          </div>
        </div>
      </div>
      <div className="get-start-summary-btn">
        <Button
          onClick={handleUpdateSubscribe}
          disabled={groupName !== "admin" || !hasChanges()}
          tooltip={groupName !== "admin" ? tooltipContent : undefined}
          tooltipOptions={{ position: "bottom", showOnDisabled: true }}
        >
          Update Plan
        </Button>
      </div>

      {/* Info or error messages */}
      {messageInfo.text && (
        <div
          className="flex justify-content-end"
          style={{ marginTop: "5.5rem" }}
        >
          <Message
            style={{ width: "356px", borderRadius: "10px" }}
            severity={messageInfo.severity}
            text={messageInfo.text}
          />
        </div>
      )}

   
      {isYearly && (
        <p style={{ marginTop: "2rem", marginRight: "390px", lineHeight: "20px" }}>
          A yearly subscription includes a discount but is billed yearly. If canceled,
          the subscription will remain active until the end of the 12-month period.
        </p>
      )}
    </div>
  );
};

export default UpdatePlanSummary;
