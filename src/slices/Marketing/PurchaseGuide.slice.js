import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { PurchaseGuideService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  detail: [],
  maxData: {},
  respSubmit: [],
  statusDetail: '',
  statusSubmit: '',
  statusMaxData: '',
};

export const getMaxData = createAsyncThunk('purchaseGuide/getMaxData', async () => {
  const res = await PurchaseGuideService.maxData();
  return res;
});

export const getDetail = createAsyncThunk('purchaseGuide/getDetail', async (payload) => {
  const res = await PurchaseGuideService.detail(payload);
  return res;
});
export const updateData = createAsyncThunk('purchaseGuide/updateData', async (payload) => {
  const res = await PurchaseGuideService.update(payload);
  return res;
});
export const purchaseGuideSlice = createSlice({
  name: 'purchaseGuide',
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
      .addCase(getMaxData.pending, (state) => {
        state.statusMaxData = STSLICE.loading;
      })
      .addCase(getMaxData.fulfilled, (state, action) => {
        state.statusMaxData = STSLICE.success;
        state.maxData = action?.payload ?? {};
      })
      .addCase(getMaxData.rejected, (state) => {
        state.statusMaxData = STSLICE.error;
      })
      .addCase(getDetail.pending, (state) => {
        state.statusDetail = STSLICE.loading;
      })
      .addCase(getDetail.fulfilled, (state, action) => {
        state.statusDetail = STSLICE.success;
        state.detail = action?.payload ?? [];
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

export const { resetData, setFilter } = purchaseGuideSlice.actions;
const purchaseGuideReducer = purchaseGuideSlice.reducer;
export default purchaseGuideReducer;
