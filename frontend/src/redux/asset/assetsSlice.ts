import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { Asset } from "@/interfaces/assetTypes";
import { fetchAssets, fetchAssetsWithOutFilter, normalizeAssetData, getUnarchivedAssets } from "@/utility/asset";

interface AssetsState {
  assets: Asset[];
  nonFilteredAssets: Asset[],
  status: string;
  error: string | null;
  isDataPresent: boolean;
}

const initialState: AssetsState = {
  assets: [],
  nonFilteredAssets: [],
  status: "idle",
  error: null,
  isDataPresent: true
};

export const fetchAssetsRedux = createAsyncThunk(
  "assets/fetchAssets",
  async () => {
    const assetData = await getUnarchivedAssets();
    if(assetData) {
      return normalizeAssetData(assetData);
    } else {
      return [];
    }
  }
);

export const fetchAssetsWithoutFilterRedux = createAsyncThunk(
  "assets/fetchAssetsWithoutFilter",
  async () => {
    const assetData = await fetchAssetsWithOutFilter();
    if(assetData) {
      return assetData
    } else {
      return [];
    }
  }
);

const assetsSlice = createSlice({
  name: "assets",
  initialState,
  reducers: {
    updateAssetData: (state, action) => {
      state.assets = action.payload;
    }
  },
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
          if(state.assets.length === 0){
            state.isDataPresent = false;
          }
        }
      )
      .addCase(fetchAssetsRedux.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Something went wrong";
        if(state.assets.length === 0){
          state.isDataPresent = false;
        }
      })
      .addCase(fetchAssetsWithoutFilterRedux.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchAssetsWithoutFilterRedux.fulfilled,
        (state, action: PayloadAction<Asset[]>) => {
          state.status = "succeeded";
          state.nonFilteredAssets = action.payload;
        }
      )
      .addCase(fetchAssetsWithoutFilterRedux.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Something went wrong";
      })
      .addCase('RESET_STORE', () => initialState);
  },
});

export const { updateAssetData } = assetsSlice.actions;
export default assetsSlice.reducer;
