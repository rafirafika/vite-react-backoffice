import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ReportsService } from '@/services';
import { STSLICE } from '@/utils/constant';
import download from 'downloadjs';

const initialState = {
  statusGenerate: '',
};

export const generate = createAsyncThunk('reports/generate', async (payload) => {
  const res = await ReportsService.generate(payload);
  if (res) {
    download(
      res,
      `${payload?.fileName || 'Reports'}.xlsx`,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
  }
  return null;
});

export const reportsSlice = createSlice({
  name: 'reports',
  initialState: initialState,
  reducers: {
    resetData: (state, action) => {
      const payload = action.payload;
      if (typeof payload === 'string') {
        state[payload] = initialState[payload];
      } else if (Array.isArray(payload)) {
        for (const item of payload) {
          state[item] = initialState[item];
        }
      }
    },
    setFilter: (state, action) => {
      state.filter = { ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(generate.pending, (state) => {
        state.statusGenerate = STSLICE.loading;
      })
      .addCase(generate.fulfilled, (state, action) => {
        state.statusGenerate = STSLICE.success;
      })
      .addCase(generate.rejected, (state) => {
        state.statusGenerate = STSLICE.error;
      });
  },
});

export const { resetData, setFilter } = reportsSlice.actions;
const reportsReducer = reportsSlice.reducer;
export default reportsReducer;
