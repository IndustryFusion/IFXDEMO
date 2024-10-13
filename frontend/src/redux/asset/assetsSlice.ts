import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Asset } from "@/interfaces/assetTypes";
import {deleteAsset, fetchCompanySpecificAssets, mapBackendDataToAsset} from "@/utility/asset"
import { getCompanyIfricId, fetchAssets } from "@/utility/asset";

interface AssetsState {
  assets: Asset[];
  twinAssets: Asset[],
  status: string;
  error: string | null;
}

const initialState: AssetsState = {
  assets: [],
  twinAssets: [],
  status: "idle",
  error: null,
};

export const fetchAssetsRedux = createAsyncThunk(
  "assets/fetchAssets",
  async () => {
    console.log("redux called")
    const companyIfricId = await getCompanyIfricId();
    console.log("companyIfricId redux",companyIfricId)
    const assetData = await fetchAssets();
    if(assetData) {
      return assetData
    } else {
      return [];
    }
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
      .addCase(fetchCompanyAssetsRedux.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchCompanyAssetsRedux.fulfilled,
        (state, action: PayloadAction<Asset[]>) => {
          state.status = "succeeded";
          state.twinAssets = action.payload;
        }
      )
      .addCase(fetchCompanyAssetsRedux.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Something went wrong";
      });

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
