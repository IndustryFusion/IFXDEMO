

import { fetchAllAssetSeries } from '@/utility/asset-series';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';


interface AssetSeriesState {
  assetSeriesData: any[];
  loaded: boolean;
  error: string | null;
  isDataPresent: boolean;
}


const initialState: AssetSeriesState = {
  assetSeriesData: [],
  loaded: false,
  isDataPresent: true,
  error: null
};


export const fetchAssetSeriesAsync = createAsyncThunk(
  'assetSeries/fetchAllSeries',
    async (_, { rejectWithValue }) => {
        const assetSeriesData = await fetchAllAssetSeries();
       console.log("assetSeriesData here is", assetSeriesData);
       
        if(assetSeriesData) return assetSeriesData

        else return [];
  }
);


const assetSeriesSlice = createSlice({
  name: 'assetSeries',
  initialState,
  reducers: {
    clearAssetSeries: (state) => {
      state.assetSeriesData = [];
      state.error = null;
    },
    resetAssetSeries: (state) => {
      return initialState;
    },
    updateAssetSeries: (state, action) => {
      state.assetSeriesData = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssetSeriesAsync.pending, (state, action) => {
        state.loaded = false;
        state.error = null;
      })
      .addCase(fetchAssetSeriesAsync.fulfilled, (state, action) => {
        state.loaded = true;
        state.assetSeriesData = action.payload;
        if(state.assetSeriesData.length === 0){
        state.isDataPresent = false;
        }
        state.error = null;
      })
      .addCase(fetchAssetSeriesAsync.rejected, (state, action) => {
        state.loaded = true;
        state.error = action.payload as string;
        if(state.assetSeriesData.length === 0){
          state.isDataPresent = false;
        }
      })
      .addCase('RESET_STORE', () => initialState);
  }
});


export const { clearAssetSeries } = assetSeriesSlice.actions;

export const selectAssetSeries = (state: { assetSeries: AssetSeriesState }) => state.assetSeries.assetSeriesData;
export const selectAssetSeriesLoading = (state: { assetSeries: AssetSeriesState }) => state.assetSeries.loaded;
export const selectAssetSeriesError = (state: { assetSeries: AssetSeriesState }) => state.assetSeries.error;
export const { resetAssetSeries, updateAssetSeries } = assetSeriesSlice.actions;
export default assetSeriesSlice.reducer;