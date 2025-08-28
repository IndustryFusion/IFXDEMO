// 
// Copyright (c) 2024 IB Systems GmbH 
// 
// Licensed under the Apache License, Version 2.0 (the "License"); 
// you may not use this file except in compliance with the License. 
// You may obtain a copy of the License at 
// 
//   http://www.apache.org/licenses/LICENSE-2.0 
// 
// Unless required by applicable law or agreed to in writing, software 
// distributed under the License is distributed on an "AS IS" BASIS, 
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. 
// See the License for the specific language governing permissions and 
// limitations under the License. 
// 

import { configureStore, combineReducers } from "@reduxjs/toolkit";
import authReducer from "./auth/authSlice";
import templatesReducer from './templates/templatesSlice';
import assetsSliceReducer from "./asset/assetsSlice";
import issueTicketsReducer from "./issue-tickets/issueTicketsSlice";
import customerInvoicesReducer from "./billing-zoho/getCustomerData"
import assetSeriesReducer from "./asset-series/assetSeriesSlice";
import assetDraftsReducer from "./draft/assetDraftByCompanyIfricId";
import modelDraftsReducer from "./draft/modelDraftByCompanyIfricId";
import modelObjectsReducer from './model-objects/modelObjectsSlice';
import productAssetsReducer from "./productAssets/productAssetsSlice";
import dashboardReducer from "./dashboard/dashboardSlice";
import { persistStore } from 'redux-persist';
import treeDataReducer from "./treeData/treeDataSlice";

export const appReducer = combineReducers({
    auth: authReducer,
    templates: templatesReducer,
    assetsSlice:assetsSliceReducer,
    issueTickets: issueTicketsReducer,
    customerInvoices: customerInvoicesReducer,
    assetSeries: assetSeriesReducer,
    assetDrafts: assetDraftsReducer,
    modelDrafts: modelDraftsReducer,
    modelObjects: modelObjectsReducer,
    dashboardSlice: dashboardReducer,
    productAssets: productAssetsReducer,
    treeData: treeDataReducer
});

const rootReducer = (state: any, action: any) => {
    if (action.type === "RESET_STORE") {
      state = {}; // Reset all state
    }
    return appReducer(state, action);
};


export const store = configureStore({
    reducer: rootReducer
});

const persistor = persistStore(store);

export const resetReduxState = async () => {
    await persistor.pause();   
    await persistor.purge(); // Clears persisted state
    store.dispatch({ type: "RESET_STORE" }); // Resets Redux state
    await persistor.flush();   
    await persistor.persist(); 
};

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;