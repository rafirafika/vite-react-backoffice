import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { NewsFeedService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  filter: {
    page: 1,
    id: '',
    name: '',
  },

  list: {},
  detail: {},
  respSubmit: {},

  statusList: '',
  statusDetail: '',
  statusSubmit: '',
  statusDelete: '',
};

export const getList = createAsyncThunk('newsFeed/getList', async (payload) => {
  const res = await NewsFeedService.list(payload);
  return res;
});
export const getDetail = createAsyncThunk('newsFeed/getDetail', async (payload) => {
  const res = await NewsFeedService.detail(payload);
  return res;
});
export const createData = createAsyncThunk('newsFeed/createData', async (payload) => {
  const res = await NewsFeedService.create(payload);
  return res;
});
export const updateData = createAsyncThunk('newsFeed/updateData', async (payload) => {
  const res = await NewsFeedService.update(payload);

  return res;
});
export const deleteData = createAsyncThunk('newsFeed/deleteData', async (payload) => {
  const res = await NewsFeedService.remove(payload);
  return res;
});
export const newsFeedSlice = createSlice({
  name: 'newsFeed',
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

export const { resetData, setFilter } = newsFeedSlice.actions;
const newsFeedReducer = newsFeedSlice.reducer;
export default newsFeedReducer;
