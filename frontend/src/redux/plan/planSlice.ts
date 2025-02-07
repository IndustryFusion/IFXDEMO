import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface PlanState {
  pricingActiveTab: number;
  selectedPlan: string | number | null;
  selectedProductCertificates: {
    addon_code: string;
    addon_quantity: string;
    addon_amount: number;
    addon_checked: boolean;
  };
  selectedCompanyCertificates: {
    addon_code: string;
    addon_quantity: string;
    addon_amount: number;
    addon_checked: boolean;
  };
  selectedStorage: {
    addon_code: string;
    addon_quantity: string;
    addon_amount: number;
    addon_checked: boolean;
  };
  monthlyPlan: {
    selectedPlan: string | number | null;
    selectedProductCertificates: Partial<PlanState['selectedProductCertificates']>;
    selectedCompanyCertificates: Partial<PlanState['selectedCompanyCertificates']>;
    selectedStorage: Partial<PlanState['selectedStorage']>;
  };
  yearlyPlan: {
    selectedPlan: string | number | null;
    selectedProductCertificates: Partial<PlanState['selectedProductCertificates']>;
    selectedCompanyCertificates: Partial<PlanState['selectedCompanyCertificates']>;
    selectedStorage: Partial<PlanState['selectedStorage']>;
  };
  subscriptionDppAccess: {
    plan_type: string;
    plan_cost: number;
    storage_addon: boolean;
    product_cert_addon: boolean;
    company_cert_addon: boolean;
    addon_storage_limit: number;
    addon_storage_remaining: number;
    addon_product_cert_limit: number;
    addon_product_cert_remaining: number;
    plan_code: string;  
    interval_unit?: string;
    product_cert_addon_limit:number;
    addon_storage_cost: number;
    product_cert_addon_cost:number,
    company_cert_addon_cost:number

  };
  companySubscription: any;
  liveStatus: string;
}

const initialState: PlanState = {
  pricingActiveTab: 0,
  selectedPlan: null,
  selectedProductCertificates: {
    addon_code: '',
    addon_quantity: '',
    addon_amount: 0,
    addon_checked: false,
  },
  selectedCompanyCertificates: {
    addon_code: '',
    addon_quantity: '',
    addon_amount: 0,
    addon_checked: false,
  },
  selectedStorage: {
    addon_code: '',
    addon_quantity: '',
    addon_amount: 0,
    addon_checked: false,
  },
  monthlyPlan: {
    selectedPlan: 1,
    selectedProductCertificates: {
      addon_code: "A2",
      addon_quantity: "200",
      addon_amount: 19.99,
      addon_checked: false,
    },
    selectedCompanyCertificates: {
      addon_code: "A3",
      addon_quantity: "1",
      addon_amount: 99.90,
      addon_checked: false,
    },
    selectedStorage: {
      addon_code: "A1",
      addon_quantity: "3",
      addon_amount: 2.99,
      addon_checked: false,
    },
  },
  yearlyPlan: {
    selectedPlan: 1,
    selectedProductCertificates: {
      addon_code: "A2",
      addon_quantity: "200",
      addon_amount: 19.99,
      addon_checked: false,
    },
    selectedCompanyCertificates: {
      addon_code: "A3",
      addon_quantity: "1",
      addon_amount: 99.90,
      addon_checked: false,
    },
    selectedStorage: {
      addon_code: "A1",
      addon_quantity: "3",
      addon_amount: 2.99,
      addon_checked: false,
    },
  },
  subscriptionDppAccess: {
    plan_type: '',
    plan_cost: 0,
    storage_addon: false,
    product_cert_addon: false,
    company_cert_addon: false,
    addon_storage_limit: 0,
    addon_storage_remaining: 0,
    addon_product_cert_limit: 0,
    addon_product_cert_remaining: 0,
    plan_code: '', 
    product_cert_addon_limit:0,
    addon_storage_cost: 0,
    product_cert_addon_cost:0,
    company_cert_addon_cost:0
    
  },
  companySubscription: null,
  liveStatus: ''
};

const planSlice = createSlice({
  name: "plan",
  initialState,
  reducers: {
    setPricingActiveTab(state, action: PayloadAction<number>) {
      state.pricingActiveTab = action.payload;
    },
    setMonthlyPlan(state, action: PayloadAction<Partial<PlanState['monthlyPlan']>>) {
      Object.assign(state.monthlyPlan, action.payload);
    },
    setYearlyPlan(state, action: PayloadAction<Partial<PlanState['yearlyPlan']>>) {
      Object.assign(state.yearlyPlan, action.payload);
    },
    setSubscriptionDppAccess(state, action: PayloadAction<Partial<PlanState['subscriptionDppAccess']>>) {
      state.subscriptionDppAccess = {
        ...state.subscriptionDppAccess,
        ...action.payload
      };
    },
    setCompanySubscription(state, action: PayloadAction<any>) {
      state.companySubscription = action.payload;
    },
    setLiveStatus(state, action: PayloadAction<string>) {
      state.liveStatus = action.payload;
    }
  },
});

export const {
  setMonthlyPlan,
  setYearlyPlan,
  setPricingActiveTab,
  setSubscriptionDppAccess,
  setCompanySubscription,
  setLiveStatus
} = planSlice.actions;

export const selectSelectedProductCertificates = (state: { plan: PlanState }) => state.plan.selectedProductCertificates;
export const selectSelectedStorage = (state: { plan: PlanState }) => state.plan.selectedStorage;
export const selectSelectedCompanyCertificates = (state: { plan: PlanState }) => state.plan.selectedCompanyCertificates;
export const selectActivePlan = (state: { plan: PlanState }) => state.plan.pricingActiveTab;

export default planSlice.reducer;