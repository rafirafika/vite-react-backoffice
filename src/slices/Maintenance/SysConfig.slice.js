import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { SysConfigService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  filter: {
    page: 1,
    code: '',
    value: '',
  },
  list: {},
  detail: '',
  webMaxImg: '',
  respSubmit: {},
  mobileMaxImg: '',
  whiteDomain: [],
  statusList: '',
  statusDetail: '',
  statusSubmit: '',
  statusGetWebMaxImg: '',
  statusGetWhiteDomain: '',
  statusGetMobileMaxImg: '',
};

export const getList = createAsyncThunk('sysConfig/getList', async (payload) => {
  const res = await SysConfigService.list(payload);
  return res;
});
export const getDetail = createAsyncThunk('sysConfig/getDetail', async (payload) => {
  const res = await SysConfigService.detail(payload);
  return res;
});
export const updateData = createAsyncThunk('sysConfig/updateData', async (payload) => {
  const res = await SysConfigService.update(payload);
  return res;
});

export const getMobileMaxImg = createAsyncThunk('sysConfig/getMobileMaxImg', async () => {
  const res = await SysConfigService.mobileMaxImg();
  return res;
});

export const getWebMaxImg = createAsyncThunk('sysConfig/getWebMaxImg', async () => {
  const res = await SysConfigService.webMaxImg();
  return res;
});

export const getWhiteDomain = createAsyncThunk('sysConfig/whiteDomain', async () => {
  const res = await SysConfigService.whiteDomain();
  const list = res?.value?.split(',') ?? [];
  return list;
});

export const sysConfigSlice = createSlice({
  name: 'sysConfig',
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
      })
      .addCase(getWebMaxImg.pending, (state) => {
        state.statusGetWebMaxImg = STSLICE.loading;
      })
      .addCase(getWebMaxImg.fulfilled, (state, action) => {
        state.statusGetWebMaxImg = STSLICE.success;
        state.webMaxImg = action?.payload ?? {};
      })
      .addCase(getWebMaxImg.rejected, (state) => {
        state.statusGetWebMaxImg = STSLICE.error;
      })
      .addCase(getMobileMaxImg.pending, (state) => {
        state.statusGetMobileMaxImg = STSLICE.loading;
      })
      .addCase(getMobileMaxImg.fulfilled, (state, action) => {
        state.statusGetMobileMaxImg = STSLICE.success;
        state.mobileMaxImg = action?.payload ?? {};
      })
      .addCase(getMobileMaxImg.rejected, (state) => {
        state.statusGetMobileMaxImg = STSLICE.error;
      })
      .addCase(getWhiteDomain.pending, (state) => {
        state.statusGetWhiteDomain = STSLICE.loading;
      })
      .addCase(getWhiteDomain.fulfilled, (state, action) => {
        state.statusGetWhiteDomain = STSLICE.success;
        state.whiteDomain = action?.payload ?? [];
      })
      .addCase(getWhiteDomain.rejected, (state) => {
        state.statusGetWhiteDomain = STSLICE.error;
      });
  },
});

export const { resetData, setFilter } = sysConfigSlice.actions;
const sysConfigReducer = sysConfigSlice.reducer;
export default sysConfigReducer;
