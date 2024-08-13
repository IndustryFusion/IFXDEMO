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
import axios from "axios";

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
  modelObjects: ModelObject[];
  status: string;
  error: string | null;
}

const initialState: ModelObjectsState = {
  modelObjects: [],
  status: "idle",
  error: null,
};

export const fetchModelObjects = createAsyncThunk(
  "modelObjects/fetchModelObjects",
  async () => {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL}/model-object`,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    console.log("model object", response.data)
    return response.data;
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
        (state, action: PayloadAction<ModelObject[]>) => {
          state.status = "succeeded";
          state.modelObjects = action.payload;
        }
      )
      .addCase(fetchModelObjects.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Something went wrong";
      });
  },
});

export default modelObjectsSlice.reducer;
