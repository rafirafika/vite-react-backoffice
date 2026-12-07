import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ApprovalMaintenanceService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  filter: {
    page: 1,
    module: '',
    dateStart: '',
    dateEnd: '',
  },

  list: {},
  detail: {},
  respSubmit: {},
  statusList: '',
  statusDetail: '',
  statusSubmit: '',
};

export const getList = createAsyncThunk('approvalMaintenance/getList', async (payload) => {
  const res = await ApprovalMaintenanceService.list(payload);
  return res;
});
export const getDetail = createAsyncThunk('approvalMaintenance/getDetail', async (payload) => {
  const res = await ApprovalMaintenanceService.detail(payload);
  return res;
});
export const updateTask = createAsyncThunk('approvalMaintenance/updateTask', async (payload) => {
  const res = await ApprovalMaintenanceService.updateTask(payload);
  return res;
});
export const approvalMaintenanceSlice = createSlice({
  name: 'approvalMaintenance',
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
      .addCase(updateTask.pending, (state) => {
        state.statusSubmit = STSLICE.loading;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.statusSubmit = STSLICE.success;
        state.respSubmit = action?.payload ?? {};
      })
      .addCase(updateTask.rejected, (state) => {
        state.statusSubmit = STSLICE.error;
      });
  },
});

export const { resetData, setFilter } = approvalMaintenanceSlice.actions;
const approvalMaintenanceReducer = approvalMaintenanceSlice.reducer;
export default approvalMaintenanceReducer;
