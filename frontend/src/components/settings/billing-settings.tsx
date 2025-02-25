import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { useEffect, useRef, useState } from "react";
import { Toast } from "primereact/toast";
import { showToast } from "@/utility/toast";
import { Button } from "primereact/button";
import Image from "next/image";
import { getAccessGroup } from "@/utility/indexed-db";
import { getCompanyDetailsById, getCompanySubscriptionAndDppAccess } from "@/utility/auth";
import Link from "next/link";
import { Tooltip } from "primereact/tooltip";
import { useDispatch, useSelector } from "react-redux";
import { getCustomerInvoices, getCustomerSubscription, setCurrentInvoice, resetBillingState } from '@/redux/billing-zoho/getCustomerData'
import { AppDispatch, RootState } from "@/redux/store";
import { cancelZohoSubscriptionBySubscriptionID, reactivateZohoSubscriptionBySubscriptionID } from '@/utility/setting';
import debounce from 'lodash/debounce';
import throttle from 'lodash/throttle';
import router from "next/router";
import { Message } from "primereact/message";
import "@/styles/settings/settings.css";
import DataBanner from "./data-banner";

interface InvoiceItem {
  project_id: string;
  time_entry_ids: string[];
  item_id: string;
  product_id: string;
  name: string;
  description: string;
  unit: string;
  code: string;
  account_id: string;
  account_name: string;
  price: number;
  quantity: number;
  discount_amount: number;
  item_total: number;
  tags: string[];
  tax_name: string;
  tax_type: string;
  tax_percentage: number;
  tax_id: string;
  product_type: string;
  item_custom_fields: any[];
  discounts: any[];
}

interface Invoice {
  customer_id: string;
  customer_email_id: string;
  invoice_id: string;
  status: "sent" | "overdue";
  invoice_date: string;
  due_date: string;
  amount: number;
  balance: number;
  currency_code: string;
  currency_symbol: string;
  invoice_url: string;
  invoice_items?: InvoiceItem[];
}

interface Subscription {
  subscription_number: string;
  subscription_id: string;
  status: string;
  child_invoice_id: string;
  current_term_starts_at: string;
  current_term_ends_at: string;
  is_item_subscriptions: boolean;
  trial_extended_count: number;
  end_of_term: boolean;
  remaining_billing_cycles: number;
}


export default function BillingSettings () {
  const toast = useRef<Toast>(null);
  // const [invoices, setInvoices] = useState<Invoice[]>();
  // const [currencySymbol, setCurrencySymbol] = useState('');
  // const [currentInvoice, setCurrentInvoice] = useState<Invoice>();
  // const [customerEmail, setCustomerEmail] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState('');
  const [loading, setLoading] = useState(false);
  // const [subtotal, setSubTotal] = useState(0);
  const [refresh, setRefresh] = useState(false);
  // const [startDate, setStartDate] = useState<Date | null>(null);
  // const [endDate, setEndDate] = useState<Date | null>(null);
  // const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState<string | null>(null);
  const invoices = useSelector((state: RootState) => state.customerInvoices.customerInvoices);
  const currentInvoice = useSelector((state: RootState) => state.customerInvoices.currentInvoice);
  const subscription = useSelector((state: RootState) => state.customerInvoices.subscription);
  const activeSubscription = subscription?.find(sub => sub.status.toLowerCase() === 'live') || subscription?.[0];
  const startDate = useSelector((state: RootState) => state.customerInvoices.startDate);
  const endDate = useSelector((state: RootState) => state.customerInvoices.endDate);
  const currencySymbol = useSelector((state: RootState) => state.customerInvoices.currencySymbol);
  const customerEmail = useSelector((state: RootState) => state.customerInvoices.customerEmail);
  const subtotal = useSelector((state: RootState) => state.customerInvoices.subtotal);
  const dispatch = useDispatch<AppDispatch>();
  const [companySubscriptionData, setCompanySubscriptionData] = useState<any>(null);


  // const loadInitialData = async () => {
  //   setLoading(true);
  //   try {
  //     const userDetails = await getAccessGroup();
  //     const companyDetails = await getCompanyDetailsById(userDetails.company_ifric_id);
  //     console.log(companyDetails)
  //     setCustomerId(companyDetails?.data[0].zsub_customer_id);
  //     if (companyDetails?.data[0].zsub_customer_id) {
  //       try {
  //         const response = await getCustomerAllInvoice(companyDetails?.data[0].zsub_customer_id);
  //         if (response?.status === 200) {
  //           console.log("refreshed invoices", response);
  //           setInvoices(response.data);
  //           setCurrentInvoice(response.data[0]);
  //           setCurrencySymbol(response.data[0].currency_symbol);
  //           setCustomerEmail(response.data[0].customer_email_id);
  //           calculateSubtotal(response.data[0].invoice_items);
  //           try {
  //             const response = await getCustomerLiveSubscription(companyDetails?.data[0].zsub_customer_id);
  //             console.log("subscription", response);
  //             if (response?.data[0]) {
  //               setSubscription(response.data[0]);
  //               setStartDate(new Date(response.data[0].current_term_starts_at));
  //               setEndDate(new Date(response.data[0].current_term_ends_at));
  //             }

  //           }
  //           catch (error: any) {
  //             if (error.response.data.statusCode === 400) {
  //               showToast(toast, "error", "Error", "You have made too many requests continuously. Please refresh after sometime.");
  //             }
  //             else {
  //               showToast(toast, "error", "Error", error.response.data.message || "Something went wrong.");
  //             }
  //           }
  //         }
  //       } catch (error: any) {
  //         if (error.response.data.statusCode === 400) {
  //           showToast(toast, "error", "Error", "You have made too many requests continuously. Please refresh after sometime.");
  //         }
  //         else {
  //           showToast(toast, "error", "Error", error.response.data.message || "Something went wrong.");
  //         }
  //       } finally {
  //         setLoading(false);
  //       }
  //     }
  //   }
  //   catch (error: any) {
  //     showToast(toast, "error", "Error", error.message);
  //   }
  // }
  const fetchCompanySubscriptionData = async () => {
    try {
      const userDetails = await getAccessGroup();
      if (userDetails?.company_ifric_id) {
        const response = await getCompanySubscriptionAndDppAccess(userDetails.company_ifric_id);    
        if (response?.data) {
          setCompanySubscriptionData(response.data.company_subscription);
          
        }
      }
    } catch (error: any) {
      showToast(toast, "error", "Error", error?.response?.data?.message || "Failed to fetch subscription details");
    }
  };
  const loadInitialData = async () => {
 
    if (invoices.length === 0 || !subscription) {
      try {
        const userDetails = await getAccessGroup();
        const companyDetails = await getCompanyDetailsById(userDetails.company_ifric_id);
        const customerId = companyDetails?.data[0].zsub_customer_id;
        setCustomerId(customerId);
        
        if (customerId) {
          if (invoices.length === 0) {
            await dispatch(getCustomerInvoices({ toast, customer_id: customerId }));
            }
          
        }
      } catch (error: any) {
          if (error.response.statusCode === 400) {
            showToast(toast, "error", "Error", "You have made too many requests continuously. Please refresh after sometime.");
          }
          else {
            showToast(toast, "error", "Error", error.response.data.message || "Something went wrong.");
          }
      }
    } else {
      // If data exists, just set the customerId for refresh functionality
      const userDetails = await getAccessGroup();
      const companyDetails = await getCompanyDetailsById(userDetails.company_ifric_id);
      setCustomerId(companyDetails?.data[0].zsub_customer_id);
    }
    
  };


  useEffect(() => {
    loadInitialData();
    fetchCompanySubscriptionData();
  }, []);

  // const refreshInvoices = async () => {
  //   setRefresh(true);
  //   try {
  //     const response = await getCustomerAllInvoice(customerId);
  //     //const response = await getCustomerAllInvoice('665250000000232122');
  //     console.log(response)
  //     if (response?.status === 200) {
  //       console.log("response", response)
  //       setInvoices(response.data);
  //       setCurrentInvoice(response.data[0]);
  //       setCurrencySymbol(response.data[0].currency_symbol);
  //       setCustomerEmail(response.data[0].customer_email_id);
  //       calculateSubtotal(response.data[0].invoice_items);
  //       console.log("invoices refreshed");
  //       try {
  //         const response = await getCustomerLiveSubscription(customerId);
  //         //const response = await getCustomerLiveSubscription('665250000000232122');
  //         if (response?.data[0]) {
  //           console.log("subscription", response);
  //           setSubscription(response.data[0]);
  //           setStartDate(new Date(response.data[0].current_term_starts_at));
  //           setEndDate(new Date(response.data[0].current_term_ends_at));
  //           showToast(toast, "success", "Success", "Invoices refreshed successfully.");
  //         }
  //       }
  //       catch (error: any) {
  //         if (error.response.data.statusCode === 400) {
  //           showToast(toast, "error", "Error", "You have made too many requests continuously. Please refresh after sometime.");
  //         }
  //         else {
  //           showToast(toast, "error", "Error", error.response.data.message || "Something went wrong.");
  //         }
  //       }
  //     }
  //   }
  //   catch (error: any) {
  //     if (error.response.data.statusCode === 400) {
  //       showToast(toast, "error", "Error", "You have made too many requests continuously. Please refresh after sometime.");
  //     }
  //     else {
  //       showToast(toast, "error", "Error", error.response.data.message || "Something went wrong.");
  //     }
  //   } finally {
  //     setRefresh(false);
  //   }
  // };

  const refreshInvoices = async () => {
    setRefresh(true);
    try {
      await dispatch(getCustomerInvoices({ toast, customer_id: customerId }));
      // await dispatch(getCustomerSubscription({ toast, customer_id: customerId }));
      // showToast(toast, "success", "Success", "Invoices refreshed successfully.");
    } catch (error: any) {
      showToast(toast, "error", "Error", error.message);
    } finally {
      setRefresh(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const invoiceLinkTemplate = (rowData: any) => {
    return (
      <a href={rowData.invoice_url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', color: '#007bff' }}>
        {rowData.invoice_id}
      </a>
    );
  };

  const currencyTemplate = (rowData: any, field: string) => {
    return `${currencySymbol}${rowData[field]}`;
  };

  const taxTemplate = (rowData: any, field: string) => {
    return `${rowData[field]} (${rowData.tax_percentage})%`;
  };
  const unitTemplate = (rowData: any, field: string) => {
    return `${rowData[field]} ${rowData.unit}`;
  };
  // const calculateSubtotal = (invoiceItems: any[]) => {
  //   const subTotal = invoiceItems.reduce((subtotal, item) => subtotal + item.item_total, 0);
  //   const roundedSubtotal = Math.round(subTotal * 100) / 100;
  //   setSubTotal(roundedSubtotal);
  // }
  const handleCancellationZohoSubscription = debounce(async () => {
    if (subscriptionStatus !== null && subscriptionStatus === 'active' && activeSubscription?.subscription_id) {
    
      try {
        const response = await cancelZohoSubscriptionBySubscriptionID(activeSubscription.subscription_id);
        if (response?.status === 201) {
          showToast(toast, "success", "Success", response.data.message);
          // await dispatch(getCustomerSubscription({ toast, customer_id: customerId }));
        }
      } catch (error: any) {
          if (error.response.data.statusCode === 400) {
            showToast(toast, "error", "Error", "You have made too many requests continuously. Please refresh after sometime.");
          }
          else {
            showToast(toast, "error", "Error", error.response.data.message || "Something went wrong.");
          }   
      }
    }
  }, 500);

  const handleActivationZohoSubscription = throttle(async () => {
    if (subscriptionStatus !== null && subscriptionStatus !== 'active' && activeSubscription?.subscription_id) {
      try {
        const response = await reactivateZohoSubscriptionBySubscriptionID(activeSubscription.subscription_id);
        if (response?.status === 201) {
          showToast(toast, "success", "Success", response.data.message);
          // Refresh subscription data
          // await dispatch(getCustomerSubscription({ toast, customer_id: customerId }));
        }
      } catch (error: any) {
            if (error.response.data.statusCode === 400) {
              showToast(toast, "error", "Error", "You have made too many requests continuously. Please refresh after sometime.");
            }
            else {
              showToast(toast, "error", "Error", error.response.data.message || "Something went wrong.");
            }   
       }
    }
  }, 1000);

  useEffect(() => {
    getCurrentSubscriptionStatus();
  }, [subscription, currentInvoice]);

  const getCurrentSubscriptionStatus = () => {
    if (currentInvoice?.invoice_id === activeSubscription?.child_invoice_id) {
      if (activeSubscription?.status === "live") {
        setSubscriptionStatus('active');
        return;
      } else if (activeSubscription?.status === "non_renewing") {
        setSubscriptionStatus('non_renewing');
        return;
      } else {
        setSubscriptionStatus('inactive');
        return;
      }
    }
    setSubscriptionStatus(null);
  };

  
  if (loading) {
    return (
      <div>
        <Toast ref={toast} />
        <div>Loading...</div>
      </div>
    );
  }

  return (
    <div className="settings_tab_content">
      <Toast ref={toast} />
      <DataBanner />
        {companySubscriptionData?.next_billing_at === null && (
          <div className="mt-3 ml-4">
            <Message
              severity="warn"
              text={`Subscription is non-renewing and will be inactive on ${formatDate(
                companySubscriptionData?.current_term_ends_at
              )}.`}
            />
          </div>
        )}
      <div className="billing_settings_wrapper header">
        <div className="billing_title_wrapper"><h3>All invoices</h3><Button className="billing_refresh_button" onClick={refreshInvoices}>
          <div>Refresh</div>
          <img src="/settings/refresh_icon.svg" className={`billing_refresh_icon ${refresh ? 'active' : ''}`} width={20} height={20} alt=""></img>
        </Button>
        <div>Please visit Zoho billing portal given below for live details.</div>
        </div>
        <DataTable value={invoices} style={{ width: '100%' }}>
          <Column field="invoice_id" header="Invoice#" body={invoiceLinkTemplate}></Column>
          <Column field="status" header="Status" />
          <Column field="invoice_date" header="Invoice date" />
          <Column field="due_date" header="Due date" />
          <Column field="amount" header="Amount" body={(rowData) => currencyTemplate(rowData, 'amount')} />
          <Column field="balance" header="Balance due" body={(rowData) => currencyTemplate(rowData, 'balance')} />
        </DataTable>
      </div>
      <div className="billing_details_column">
        {companySubscriptionData?.email && (
            <div>
              <h3>Emailed to</h3>
              <div>{companySubscriptionData.email}</div>
            </div>
          )}
        {companySubscriptionData && (
          <div>
            <h3>Subscription term</h3>
            <div>
              From {formatDate(companySubscriptionData.current_term_starts_at)} to{" "}
              {formatDate(companySubscriptionData.current_term_ends_at)}
            </div>
          </div>
        )}
      </div>
      <div className="billing_settings_wrapper">
        <h3>More Information</h3>
        <div>Visit below Zoho client portal for more details on billing.</div>
        <div className="billing_note_text">Password can be found in your email with subject - IFRIC UG has invited you to join their portal.</div>
        <Link className="subscription_action_button cancel" style={{ marginTop: "10px" }} href="https://billing.zohosecure.eu/portal/ifric" target="_blank">
          <div>Visit portal</div>
          <img src="/settings/open_portal.svg" className="billing_refresh_icon" width={20} height={20} alt=""></img>
        </Link>
      </div>
      <div className="billing_settings_wrapper margin_top">
        <div className="subscription_actions_wrapper">
          <div>
            <h3>Current subscription</h3>
            {companySubscriptionData && (
              <div className={`subscription_status_pill ${companySubscriptionData.status === 'live' ? 'active' : 'cancelled'}`}>
                {companySubscriptionData.status}
              </div>
            )}
          </div>
          <Tooltip target=".tooltip_wrapper" position="top" />
          <div>
            <div className="tooltip_wrapper">
              <Button
                className="subscription_action_button cancel"
                onClick={() => router.push({pathname: '/update-plan',query: { from: 'billing-settings' }})}
              >
                <div>Update Plan</div>
                <img
                  src="/settings/cancel_subscription.svg"
                  className="billing_refresh_icon"
                  width={20}
                  height={20}
                  alt=""
                />
              </Button>
            </div>
            <div className="tooltip_wrapper" data-pr-tooltip={(companySubscriptionData?.status !=='live') ? "You don't have an active subscription" : undefined}>
              <Button
                className="subscription_action_button cancel"
                disabled={companySubscriptionData?.status !=='live'}
                onClick={handleCancellationZohoSubscription}
              >
                <div>Cancel</div>
                <img
                  src="/settings/cancel_subscription.svg"
                  className="billing_refresh_icon"
                  width={20}
                  height={20}
                  alt=""
                />
              </Button>
            </div>
            
            <div className="tooltip_wrapper" data-pr-tooltip={companySubscriptionData?.status =='live' ? "You already have an active subscription" : undefined}>
              <Button
                className="subscription_action_button"
                disabled={companySubscriptionData?.status =='live'}
                onClick={handleActivationZohoSubscription}
              >
                <div>Reactivate</div>
                <img
                  src="/settings/activate_subscription.svg"
                  className="billing_refresh_icon"
                  width={20}
                  height={20}
                  alt=""
                />
              </Button>
            </div>
            
          </div>
        </div>
        <DataTable value={currentInvoice?.invoice_items} style={{ width: '100%' }}>
          <Column field="name" header="Plan & Add on details"></Column>
          <Column field="quantity" header="Qty" body={(rowData) => unitTemplate(rowData, 'quantity')}></Column>
          <Column field="discount_amount" header="Discount" body={(rowData) => currencyTemplate(rowData, 'discount_amount')}></Column>
          <Column field="tax_name" header="Tax" body={(rowData) => taxTemplate(rowData, 'tax_name')}></Column>
          <Column field="price" header="Rate" body={(rowData) => currencyTemplate(rowData, 'price')}></Column>
          <Column field="item_total" header="Amount" body={(rowData) => currencyTemplate(rowData, 'item_total')}></Column>
        </DataTable>
      </div>
      {currentInvoice?.invoice_items && (
        <div className="total_value_grid">
          <div>
            <div>Sub total</div><div className="-ml-4">{currencySymbol} {subtotal}</div>
          </div>
          <div>
            <div>{currentInvoice?.invoice_items[0].tax_name}{" "}{`(${currentInvoice?.invoice_items[0].tax_percentage}) %`}</div><div className="-ml-3"> {currencySymbol}{" "} {(subtotal * (currentInvoice?.invoice_items[0].tax_percentage / 100)).toFixed(2)}
            </div>
          </div>
          <div>
            <div>Total</div><div className="-ml-4">{currencySymbol} {currentInvoice.amount}</div>
          </div>

        </div>
      )}
    </div>
  );
}