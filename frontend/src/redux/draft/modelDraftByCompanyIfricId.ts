import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getAllModelsByCompanyIfricId } from '@/utility/form-util';
import { Toast } from 'primereact/toast';

const API_URL = process.env.NEXT_PUBLIC_IFRIC_PLATFORM_BACKEND_URL || '';

export const fetchModelDrafts = createAsyncThunk(
  'modelDrafts/fetchModelDrafts',
  async ({ toast }: { toast: React.RefObject<Toast> }, { rejectWithValue }) => {
    try {
      const drafts = await getAllModelsByCompanyIfricId(API_URL, toast);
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

const modelDraftsSlice = createSlice({
  name: 'modelDrafts',
  initialState: {
    drafts: [],
    status: 'loading',
    error: null,
  },
  reducers: {
    updateModelDraft: (state, action) => {
      state.drafts = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchModelDrafts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchModelDrafts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.drafts = action.payload;
      })
      .addCase(fetchModelDrafts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      });
  },
});

export const { updateModelDraft } = modelDraftsSlice.actions;
export default modelDraftsSlice.reducer;
