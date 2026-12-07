import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { LovService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  filter: {
    page: 1,
    code: '',
    name: '',
    parameter: '',
  },

  list: {},
  detail: {},
  ddlParent: [],
  respSubmit: {},
  detailParam: {},
  detailParent: {},
  ddlParameter: [],

  statusList: '',
  statusDetail: '',
  statusSubmit: '',
  statusDelete: '',
  statusDdlParam: '',
  statusDdlParent: '',
  statusDetailParam: '',
  statusDetailParent: '',
};

export const getParameter = createAsyncThunk('parameter/getParameter', async () => {
  const res = LovService.ddl_category();
  return res;
});

export const getDetailParameter = createAsyncThunk(
  'parameter/getDetailParameter',
  async (payload) => {
    const res = LovService.detail_category(payload);
    return res;
  }
);

export const getParent = createAsyncThunk('parameter/getParent', async (payload) => {
  const res = LovService.ddl_parent(payload);
  return res;
});

export const getList = createAsyncThunk('parameter/getList', async (payload) => {
  const res = LovService.list(payload);
  return res;
});
export const getDetail = createAsyncThunk('parameter/getDetail', async (payload) => {
  const res = LovService.detail(payload);
  return res;
});
export const getDetailParent = createAsyncThunk('parameter/getDetailParent', async (payload) => {
  const res = LovService.detailParent(payload);
  return res;
});
export const createData = createAsyncThunk('parameter/createData', async (payload) => {
  const res = LovService.create(payload);
  return res;
});
export const updateData = createAsyncThunk('parameter/updateData', async (payload) => {
  const res = LovService.update(payload);
  return res;
});
export const deleteData = createAsyncThunk('parameter/deleteData', async (payload) => {
  const res = await LovService.remove(payload);
  return res;
});
export const parameterSlice = createSlice({
  name: 'parameter',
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
      .addCase(getParameter.pending, (state) => {
        state.statusDdlParam = STSLICE.loading;
      })
      .addCase(getParameter.fulfilled, (state, action) => {
        state.statusDdlParam = STSLICE.success;
        state.ddlParameter = action?.payload?.data ?? [];
      })
      .addCase(getParameter.rejected, (state) => {
        state.statusDdlParam = STSLICE.error;
      })
      .addCase(getDetailParameter.pending, (state) => {
        state.statusDetailParam = STSLICE.loading;
      })
      .addCase(getDetailParameter.fulfilled, (state, action) => {
        state.statusDetailParam = STSLICE.success;
        state.detailParam = action?.payload;
      })
      .addCase(getDetailParameter.rejected, (state) => {
        state.statusDetailParam = STSLICE.error;
      })
      .addCase(getDetailParent.pending, (state) => {
        state.statusDetailParent = STSLICE.loading;
      })
      .addCase(getDetailParent.fulfilled, (state, action) => {
        state.statusDetailParent = STSLICE.success;
        state.detailParent = action?.payload;
      })
      .addCase(getDetailParent.rejected, (state) => {
        state.statusDetailParent = STSLICE.error;
      })
      .addCase(getParent.pending, (state) => {
        state.statusDdlParent = STSLICE.loading;
      })
      .addCase(getParent.fulfilled, (state, action) => {
        state.statusDdlParent = STSLICE.success;
        state.ddlParent = action?.payload?.data ?? [];
      })
      .addCase(getParent.rejected, (state) => {
        state.statusDdlParent = STSLICE.error;
      })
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
      });
  },
});

export const { resetData, setFilter } = parameterSlice.actions;
const parameterReducer = parameterSlice.reducer;
export default parameterReducer;
