import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getCustomerAllInvoice, getCustomerLiveSubscription } from "@/utility/setting";
import { fetchZohoSubscriptionsByCustomerId } from '@/utility/auth';
import { Toast } from 'primereact/toast';
import { getAccessGroup } from '@/utility/indexed-db';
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


interface CustomerBillingState {
  customerInvoices: Invoice[];
  currentInvoice: Invoice | null;
  subscription: Subscription[];
  activeSubscription: Subscription | null;  
  currencySymbol: string;
  customerEmail: string | null;
  startDate: string | null;
  endDate: string | null;
  subtotal: number;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: CustomerBillingState = {
  customerInvoices: [],
  currentInvoice: null,
  subscription: [],
  activeSubscription: null,
  currencySymbol: '',
  startDate: null,
  endDate: null,
  customerEmail: null,
  subtotal: 0,
  status: 'idle',
  error: null
};

export const getCustomerInvoices = createAsyncThunk(
  'customerBilling/getCustomerInvoice',
  async ({ toast, customer_id }: { toast: React.RefObject<Toast>, customer_id: string }, { rejectWithValue }) => {
    try {
      const indexedDbData = await getAccessGroup();
      // if(Object.keys(indexedDbData).length && indexedDbData.invoice) {
      //   return indexedDbData.invoice;
      // }
      const response = await getCustomerAllInvoice(customer_id);
    
      if (response) {
        return response;
      } else {
        toast?.current?.show({severity: 'error', summary: 'Error', detail: 'Error fetching invoices.', life: 3000});
        return rejectWithValue('Error fetching invoices.');
      }
    } catch (error: any) {
      toast?.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error.response?.data?.message || 'Something went wrong.',
        life: 3000
      });
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch invoices');
    }
  }
);


export const getCustomerSubscription = createAsyncThunk(
  'customerBilling/getCustomerSubscription',
  async ({ toast, customer_id }: { toast: React.RefObject<Toast>, customer_id: string }, { rejectWithValue }) => {
    try {
      const indexedDbData = await getAccessGroup();
      // if(Object.keys(indexedDbData).length && indexedDbData.subscription) {
      //   return indexedDbData.subscription;
      // }
      const response = await fetchZohoSubscriptionsByCustomerId(customer_id);
      if (response) {
        return response;
      }
    } catch (error: any) {
      toast?.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: error.response?.data?.message || 'Something went wrong.',
        life: 3000
      });
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch subscription');
    }
  }
);

const calculateSubtotal = (invoiceItems: InvoiceItem[]): number => {
  const subTotal = invoiceItems.reduce((subtotal, item) => subtotal + item.item_total, 0);
  return Math.round(subTotal * 100) / 100;
};

const customerBillingSlice = createSlice({
  name: 'customerBilling',
  initialState,
  reducers: {
    setCurrentInvoice: (state, action: PayloadAction<Invoice>) => {
      state.currentInvoice = action.payload;
      if (action.payload.invoice_items) {
        state.subtotal = calculateSubtotal(action.payload.invoice_items);
      }
    },
    resetBillingState: (state) => {
      return initialState;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCustomerInvoices.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(getCustomerInvoices.fulfilled, (state, action: PayloadAction<Invoice[]>) => {
        state.status = 'succeeded';
        state.customerInvoices = action.payload;
        if (action.payload.length > 0) {
          state.currentInvoice = action.payload[0];
          state.currencySymbol = action.payload[0].currency_symbol;
          state.customerEmail = action.payload[0].customer_email_id;
          if (action.payload[0].invoice_items) {
            state.subtotal = calculateSubtotal(action.payload[0].invoice_items);
          }
        }
      })
      .addCase(getCustomerInvoices.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(getCustomerSubscription.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(getCustomerSubscription.fulfilled, (state, action: PayloadAction<Subscription[]>) => {
        state.status = 'succeeded';
        const subscriptions = action.payload || [];
        state.subscription = subscriptions;

        if (subscriptions.length > 0) {
          // Find active subscription from the array
          const activeSubscription = subscriptions.find(
            sub => sub.status.toLowerCase() === 'live'
          );
        if (activeSubscription) {
          const currentDate = new Date();
          const endDate = new Date(activeSubscription.current_term_ends_at);

          if (endDate > currentDate) {
            state.activeSubscription = activeSubscription;
            state.startDate = activeSubscription.current_term_starts_at;
            state.endDate = activeSubscription.current_term_ends_at;
          } else {
            // If end date is in the past, find next active subscription with future end date
            const nextActiveSubscription = subscriptions.find(sub => 
              sub.status.toLowerCase() === 'live' && 
              new Date(sub.current_term_ends_at) > currentDate
            );

            if (nextActiveSubscription) {
              state.activeSubscription = nextActiveSubscription;
              state.startDate = nextActiveSubscription.current_term_starts_at;
              state.endDate = nextActiveSubscription.current_term_ends_at;
            }
          }
        } else {
            // Get most recent subscription if no active one found
            const mostRecent = [...subscriptions].sort((a, b) => 
              new Date(b.current_term_starts_at).getTime() - 
              new Date(a.current_term_starts_at).getTime()
            )[0];
            
            state.activeSubscription = mostRecent;
            state.startDate = mostRecent.current_term_starts_at;
            state.endDate = mostRecent.current_term_ends_at;
          }
        } else {
          state.activeSubscription = null;
          state.startDate = null;
          state.endDate = null;
        }
      })
      .addCase(getCustomerSubscription.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  },
});

export const { setCurrentInvoice, resetBillingState } = customerBillingSlice.actions;
export default customerBillingSlice.reducer;