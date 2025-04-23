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

import { fetchAssetsByProduct } from "@/utility/asset";
import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";

const initialState ={
    productAssetName:"",
    productAssets:{
        modelAsset:[],
        companyTwinCount:0
    },
    status: "idle",
    error: "" 
}


export const fetchProductAsssets =createAsyncThunk("productAssets/fetchProductAssets",
    async (_, { getState }) => {
        const { productAssets } = getState() as { productAssets: typeof initialState }; 
        const response = await fetchAssetsByProduct(productAssets.productAssetName);
        if(response){
            return { productAssets: response };;
        }
    }
)

const productAssetsSlice =  createSlice({
   name:"productAssets",
   initialState,
   reducers:{
    setProductAssetName: (state, action: PayloadAction<string>) => {
        state.productAssetName = action.payload;
      },
   },
   extraReducers: (builder) => {
    builder
      .addCase(fetchProductAsssets.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchProductAsssets.fulfilled,
        (state, action: PayloadAction<{productAssets: []} >) => {
          state.status = "succeeded";
          state.productAssets = action.payload.productAssets;
         
        }
      )
      .addCase(fetchProductAsssets.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Something went wrong";
      });
  }
});
export const { setProductAssetName } = productAssetsSlice.actions;
export default productAssetsSlice.reducer;


