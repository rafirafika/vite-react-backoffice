import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { PageBackgroundService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  filter: {
    page: 1,
    name: '',
    publishDateFrom: '',
    publishDateTo: '',
  },

  list: {},
  detail: {},
  respSubmit: {},

  statusList: '',
  statusDetail: '',
  statusSubmit: '',
  statusDelete: '',
};

export const getList = createAsyncThunk('pageBackground/getList', async (payload) => {
  const res = await PageBackgroundService.list(payload);
  return res;
});
export const getDetail = createAsyncThunk('pageBackground/getDetail', async (payload) => {
  const res = await PageBackgroundService.detail(payload);
  return res;
});
export const createData = createAsyncThunk('pageBackground/createData', async (payload) => {
  const res = await PageBackgroundService.create(payload);
  return res;
});
export const updateData = createAsyncThunk('pageBackground/updateData', async (payload) => {
  const res = await PageBackgroundService.update(payload);

  return res;
});
export const deleteData = createAsyncThunk('pageBackground/deleteData', async (payload) => {
  const res = await PageBackgroundService.remove(payload);
  return res;
});
export const pageBackgroundSlice = createSlice({
  name: 'pageBackground',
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
      });
  },
});

export const { resetData, setFilter } = pageBackgroundSlice.actions;
const pageBackgroundReducer = pageBackgroundSlice.reducer;
export default pageBackgroundReducer;
