import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { Asset } from "@/interfaces/assetTypes";
import {mapBackendDataToAsset} from "@/utility/asset"

interface AssetsState {
  assets: Asset[];
  status: string;
  error: string | null;
}

const initialState: AssetsState = {
  assets: [],
  status: "idle",
  error: null,
};

export const fetchAssetsRedux = createAsyncThunk(
  "assets/fetchAssets",
  async () => {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL}/asset`,
      {
        headers: {
          "Content-Type": "application/ld+json",
          Accept: "application/ld+json",
        },
      }
    );
    const responseData = mapBackendDataToAsset(response.data);
    return responseData;
  }
);

const assetsSlice = createSlice({
  name: "assets",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssetsRedux.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchAssetsRedux.fulfilled,
        (state, action: PayloadAction<Asset[]>) => {
          state.status = "succeeded";
          state.assets = action.payload;
        }
      )
      .addCase(fetchAssetsRedux.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Something went wrong";
      });
  },
});

export default assetsSlice.reducer;
