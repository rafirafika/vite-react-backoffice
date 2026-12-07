import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ActivityLogService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  filter: {
    page: 1,
    module: '',
    actionBy: '',
    dateStart: '',
    dateEnd: '',
  },

  list: {},
  detail: {},
  statusList: '',
  statusDetail: '',
};

export const getList = createAsyncThunk('activityLogs/getList', async (payload) => {
  const res = await ActivityLogService.list(payload);
  return res;
});
export const getDetail = createAsyncThunk('activityLogs/getDetail', async (payload) => {
  const res = await ActivityLogService.detail(payload);
  return res;
});
export const activityLogsSlice = createSlice({
  name: 'activityLogs',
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
      });
  },
});

export const { resetData, setFilter } = activityLogsSlice.actions;
const activityLogsReducer = activityLogsSlice.reducer;
export default activityLogsReducer;
