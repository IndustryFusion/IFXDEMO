import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { Asset } from "@/interfaces/assetTypes";
import {deleteAsset, fetchCompanySpecificAssets, mapBackendDataToAsset} from "@/utility/asset"
import { getCompanyIfricId } from "@/utility/asset";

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
    console.log("redux called")
    const companyIfricId = await getCompanyIfricId();
    console.log("companyIfricId redux",companyIfricId)
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_IFX_BACKEND_URL}/asset/get-filter-data/${companyIfricId}`,
      {
        headers: {
          "Content-Type": "application/ld+json",
          Accept: "application/ld+json",
        },
      }
    );
    const responseData = mapBackendDataToAsset(response.data);
    
    console.log("redux assets ",responseData)
    return responseData;
  }
);

export const fetchCompanyAssetsRedux = createAsyncThunk(
  "assets/fetchCompanyAssets",
  async (_, { rejectWithValue }) => {
    try {
      console.log("redux assets company specific")
      const companyAssetData = await fetchCompanySpecificAssets();
      console.log("companyAssetData",companyAssetData)
      return companyAssetData || [];
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);
export const deleteAssetRedux = createAsyncThunk(
  "assets/deleteAsset",
  async ({ assetId }: { assetId: string }, { rejectWithValue }) => {
    try {
      const companyIfricId = await getCompanyIfricId();
      await deleteAsset(assetId, companyIfricId);
      return assetId;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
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
