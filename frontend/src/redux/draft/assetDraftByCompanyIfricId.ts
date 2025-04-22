import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchAssetDraftsByCompanyIfricId } from '@/utility/form-util';
import { Toast } from 'primereact/toast';

const API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL || '';

export const fetchDrafts = createAsyncThunk(
  'assetDrafts/fetchDrafts',
  async ({ toast }: { toast: React.RefObject<Toast> }, { rejectWithValue }) => {
    try {
      const drafts = await fetchAssetDraftsByCompanyIfricId(API_URL, toast);
      return drafts;
    } catch (error) {
      toast?.current?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to fetch drafts.',
        life: 3000,
      });
      return rejectWithValue(error.message);
    }
  }
);

const assetDraftsSlice = createSlice({
  name: 'assetDrafts',
  initialState: {
    drafts: [],
    status: 'loading',
    error: null,
  },
  reducers: {
    updateAssetDraft: (state, action) => {
      state.drafts = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDrafts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchDrafts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.drafts = action.payload;
      })
      .addCase(fetchDrafts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  },
});

export const { updateAssetDraft } = assetDraftsSlice.actions;
export default assetDraftsSlice.reducer;
