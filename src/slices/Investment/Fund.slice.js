import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { STSLICE } from '@/utils/constant';
import { FundService } from '@/services';
const initialState = {
  filter: {
    page: 1,
    code: '',
    name: '',
  },
  list: {},
  detail: {},
  ddlPlan: [],
  ddlFund: [],
  respSubmit: {},
  statusList: '',
  statusDetail: '',
  statusSubmit: '',
  statusDelete: '',
  statusDdlPlan: '',
  statusDdlFund: '',
};

export const getList = createAsyncThunk('fundMng/getList', async (payload) => {
  const res = await FundService.list(payload);
  return res;
});
export const getDetail = createAsyncThunk('fundMng/getDetail', async (payload) => {
  const res = await FundService.detail(payload);
  return res;
});

export const createData = createAsyncThunk('fundMng/createData', async (payload) => {
  const res = await FundService.create(payload);
  return res;
});
export const updateData = createAsyncThunk('fundMng/updateData', async (payload) => {
  const res = await FundService.update(payload);
  return res;
});
export const deleteData = createAsyncThunk('fundMng/deleteData', async (payload) => {
  const res = await FundService.remove(payload);
  return res;
});
export const getDdlPlan = createAsyncThunk('fundMng/getDdlPlan', async () => {
  const res = await FundService.ddlPlan();
  return res;
});
export const getDdlFund = createAsyncThunk('fundMng/getDdlFund', async (payload) => {
  const res = await FundService.ddlFund(payload);
  return res;
});
export const fundMngSlice = createSlice({
  name: 'fundMng',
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
      .addCase(createData.pending, (state) => {
        state.statusSubmit = STSLICE.loading;
      })
      .addCase(createData.fulfilled, (state, action) => {
        state.statusSubmit = STSLICE.success;
        state.respSubmit = action.payload;
      })
      .addCase(createData.rejected, (state) => {
        state.statusSubmit = STSLICE.error;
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
      .addCase(deleteData.pending, (state) => {
        state.statusDelete = STSLICE.loading;
      })
      .addCase(deleteData.fulfilled, (state, action) => {
        state.statusDelete = STSLICE.success;
      })
      .addCase(deleteData.rejected, (state) => {
        state.statusDelete = STSLICE.error;
      })
      .addCase(getDdlPlan.pending, (state) => {
        state.statusDdlPlan = STSLICE.loading;
      })
      .addCase(getDdlPlan.fulfilled, (state, action) => {
        state.statusDdlPlan = STSLICE.success;
        state.ddlPlan = action?.payload?.data ?? [];
      })
      .addCase(getDdlPlan.rejected, (state) => {
        state.statusDdlPlan = STSLICE.error;
      })
      .addCase(getDdlFund.pending, (state) => {
        state.statusDdlFund = STSLICE.loading;
      })
      .addCase(getDdlFund.fulfilled, (state, action) => {
        state.statusDdlFund = STSLICE.success;
        state.ddlFund = action?.payload?.data ?? [];
      })
      .addCase(getDdlFund.rejected, (state) => {
        state.statusDdlFund = STSLICE.error;
      });
  },
});

export const { resetData, setFilter } = fundMngSlice.actions;
const fundMngReducer = fundMngSlice.reducer;
export default fundMngReducer;
