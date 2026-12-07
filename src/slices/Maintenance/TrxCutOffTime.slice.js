import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { TrxCutOffTimeService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  filter: {
    page: 1,
    transactionType: '',
  },
  list: {},
  detail: {},
  respSubmit: {},
  statusList: '',
  statusDetail: '',
  statusSubmit: '',
};

export const getList = createAsyncThunk('trxCutOffTime/getList', async (payload) => {
  const res = await TrxCutOffTimeService.list(payload);
  return res;
});
export const getDetail = createAsyncThunk('trxCutOffTime/getDetail', async (payload) => {
  const res = await TrxCutOffTimeService.detail(payload);
  return res;
});
export const updateData = createAsyncThunk('trxCutOffTime/updateData', async (payload) => {
  const res = await TrxCutOffTimeService.update(payload);
  return res;
});
export const trxCutOffTimeSlice = createSlice({
  name: 'trxCutOffTime',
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
      .addCase(getList.pending, (state) => {
        state.statusList = STSLICE.loading;
      })
      .addCase(getList.fulfilled, (state, action) => {
        state.statusList = STSLICE.success;
        state.list = action?.payload ?? {};
      })
      .addCase(getList.rejected, (state) => {
        state.statusList = STSLICE.error;
      })
      .addCase(getDetail.pending, (state) => {
        state.statusDetail = STSLICE.loading;
      })
      .addCase(getDetail.fulfilled, (state, action) => {
        state.statusDetail = STSLICE.success;
        state.detail = action?.payload ?? {};
      })
      .addCase(getDetail.rejected, (state) => {
        state.statusDetail = STSLICE.error;
      })
      .addCase(updateData.pending, (state) => {
        state.statusSubmit = STSLICE.loading;
      })
      .addCase(updateData.fulfilled, (state, action) => {
        state.statusSubmit = STSLICE.success;
      })
      .addCase(updateData.rejected, (state) => {
        state.statusSubmit = STSLICE.error;
      });
  },
});

export const { resetData, setFilter } = trxCutOffTimeSlice.actions;
const trxCutOffTimeReducer = trxCutOffTimeSlice.reducer;
export default trxCutOffTimeReducer;
