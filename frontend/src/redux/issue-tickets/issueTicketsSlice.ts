import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { getAccessGroup } from '@/utility/indexed-db';
import { getHelpCenterTicket } from '@/utility/help-center';

export interface Ticket {
  _id: string;
  company_id: string;
  active: boolean;
  user_email: string;
  ticket_key: string;
  due_date: string;
  ticket_status: string;
  jiraDetails?: any;
}

interface IssueTicketsState {
  tickets: Ticket[];
  isLoading: boolean;
  error: string | null;
}

const initialState: IssueTicketsState = {
  tickets: [],
  isLoading: false,
  error: null,
};

export const fetchTickets = createAsyncThunk<
  Ticket[],
  void,
  { rejectValue: string }
>(
  'issueTickets/fetchTickets',
  async (_, { rejectWithValue }) => {
    try {
      const accessGroupData = await getAccessGroup();
      if (!accessGroupData?.company_ifric_id) {
        throw new Error('Access group information is incomplete');
      }

      const apiUrl = process.env.NEXT_PUBLIC_IFX_BACKEND_URL;
      console.log('API URL:', apiUrl);

      const response = await getHelpCenterTicket(accessGroupData.company_ifric_id);

      console.log('API Response:', response?.data);

      if (response?.data) {
        return response.data;
      } else {
        return rejectWithValue('No data found for the tickets.');
      }
    } catch (error: any) {
      console.error('Error fetching tickets:', error.response || error);
      return rejectWithValue(
        error.response?.data?.message || error.message || 'An error occurred while fetching tickets'
      );
    }
  }
);

const issueTicketsSlice = createSlice({
  name: 'issueTickets',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTickets.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTickets.fulfilled, (state, action: PayloadAction<Ticket[]>) => {
        state.isLoading = false;
        state.tickets = action.payload;
      })
      .addCase(fetchTickets.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload || 'An error occurred';
      });
  },
});

export default issueTicketsSlice.reducer;