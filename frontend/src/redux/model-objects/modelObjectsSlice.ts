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

import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { getAccessGroup } from "@/utility/indexed-db";
import { getCompanyModelObject } from "@/utility/asset";

interface ModelObject {
  product_name: any;
  name?: string;
  _id: string;
  id?: string;
  type: string;
  modelName?: string;
  properties?: Record<string, any>;
}

interface ModelObjectsState {
  items: any;
  modelObjects: ModelObject[];
  modelObjectCount: number;
  status: string;
  error: string | null;
}

const initialState: ModelObjectsState = {
  modelObjects: [],
  modelObjectCount: 0,
  status: "idle",
  error: null,
  items: undefined
};

export const fetchModelObjects = createAsyncThunk<
  { modelObjects: ModelObject[]; modelObjectCount: number } | undefined,
  void
>(
  "modelObjects/fetchModelObjects",
  async () => {
    try {
      const data = await getAccessGroup();
      const companyIfricId = data.company_ifric_id
      const response = await getCompanyModelObject(companyIfricId);

      if(response && response.data) {
        return {
          modelObjects: response.data.reverse(),
          modelObjectCount: response.data.length
        }
      } else {
        return undefined; 
      }
    } catch(error: any) {
      throw error;
    }
  }
);

const modelObjectsSlice = createSlice({
  name: "modelObjects",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchModelObjects.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchModelObjects.fulfilled,
        (state, action: PayloadAction<{modelObjects: ModelObject[]; modelObjectCount: number } | undefined>) => {
          state.status = "succeeded";
          if (action.payload) {
            state.modelObjects = action.payload.modelObjects;
            state.modelObjectCount = action.payload.modelObjectCount;
          } else {
            state.modelObjects = initialState.modelObjects;
            state.modelObjectCount = initialState.modelObjectCount;
          }
        }
      )
      .addCase(fetchModelObjects.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Something went wrong";
      });
  },
});

export default modelObjectsSlice.reducer;
