import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { LandingPageService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  detail: [],
  respSubmit: [],
  statusDetail: '',
  statusSubmit: '',
};

export const getDetail = createAsyncThunk('landingPage/getDetail', async (payload) => {
  const res = await LandingPageService.detail(payload);
  return res;
});
export const updateData = createAsyncThunk('landingPage/updateData', async (payload) => {
  const res = await LandingPageService.update(payload);
  return res;
});
export const landingPageSlice = createSlice({
  name: 'landingPage',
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

export const { resetData, setFilter } = landingPageSlice.actions;
const landingPageReducer = landingPageSlice.reducer;
export default landingPageReducer;
