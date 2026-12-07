import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { CampaignService } from '@/services';
import { STSLICE } from '@/utils/constant';

const initialState = {
  filter: {
    id: '',
    page: 1,
    search: '',
    endDate: '',
    startDate: '',
  },
  list: {},
  detail: '',
  respSubmit: {},
  statusList: '',
  statusDetail: '',
  statusSubmit: '',
};

export const getList = createAsyncThunk('campaign/getList', async (payload) => {
  const res = await CampaignService.list(payload);
  return res;
});

export const getProductCategoryList = createAsyncThunk(
  'campaign/getProductCategoryList',
  async () => {
    const res = await CampaignService.productCategoryList();
    return res;
  }
);

export const getDetail = createAsyncThunk('campaign/getDetail', async (payload) => {
  const res = await CampaignService.detail(payload);

  return res;
});

export const createData = createAsyncThunk('campaign/createData', async (payload) => {
  const res = await CampaignService.create(payload);

  return res;
});

export const updateData = createAsyncThunk('campaign/updateData', async (payload) => {
  const res = await CampaignService.update(payload);

  return res;
});

export const deleteData = createAsyncThunk('campaign/deleteData', async (payload) => {
  const res = await CampaignService.remove(payload);

  return res;
});

export const campaignSlice = createSlice({
  name: 'campaign',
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
      });
  },
});

export const { resetData, setFilter, updateDataDummy } = campaignSlice.actions;
const campaignReducer = campaignSlice.reducer;
export default campaignReducer;
