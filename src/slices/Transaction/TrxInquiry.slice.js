import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { TransactionService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  filter: {
    page: 1,
    type: '',
    idNo: '',
    fund: '',
    status: '',
    trxRefNo: '',
    fullName: '',
    createdDate: '',
  },

  list: {},
  detail: {},
  summaryTrx: {},
  statusList: '',
  statusDetail: '',
  statusSummaryTrx: '',
};

export const getList = createAsyncThunk('trxInquiry/getList', async (payload) => {
  const res = await TransactionService.listHistory(payload);
  return res;
});
export const getDetail = createAsyncThunk('trxInquiry/getDetail', async (payload) => {
  const res = await TransactionService.detailHistory(payload);
  return res;
});

export const getSummaryTrx = createAsyncThunk('trxInquiry/getSummaryTrx', async () => {
  const res = await TransactionService.trxSummary();
  return res;
});
export const trxInquirySlice = createSlice({
  name: 'trxInquiry',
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
      .addCase(getSummaryTrx.pending, (state) => {
        state.statusSummaryTrx = STSLICE.loading;
      })
      .addCase(getSummaryTrx.fulfilled, (state, action) => {
        state.statusSummaryTrx = STSLICE.success;
        state.summaryTrx = action?.payload ?? {};
      })
      .addCase(getSummaryTrx.rejected, (state) => {
        state.statusSummaryTrx = STSLICE.error;
      });
  },
});

export const { resetData, setFilter } = trxInquirySlice.actions;
const trxInquiryReducer = trxInquirySlice.reducer;
export default trxInquiryReducer;
