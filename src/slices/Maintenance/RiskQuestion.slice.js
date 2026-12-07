import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { RiskProfileService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  filter: {
    page: 1,
    code: '',
    name: '',
  },
  list: {},
  detail: '',
  respSubmit: {},
  statusList: '',
  statusDetail: '',
  statusSubmit: '',
  statusDelete: '',
  ddlSection: [],
  statusDdlSection: '',
};

export const getList = createAsyncThunk('riskQuestion/getList', async (payload) => {
  const res = await RiskProfileService.list(payload);
  return res;
});

export const getDetail = createAsyncThunk('riskQuestion/getDetail', async (payload) => {
  const res = await RiskProfileService.detail(payload);
  return res;
});
export const updateData = createAsyncThunk('riskQuestion/updateData', async (payload) => {
  const res = await RiskProfileService.update(payload);
  return res;
});
export const createData = createAsyncThunk('riskQuestion/createData', async (payload) => {
  const res = await RiskProfileService.create(payload);
  return res;
});

export const deleteData = createAsyncThunk('riskQuestion/deleteData', async (payload) => {
  const res = await RiskProfileService.remove(payload);
  return res;
});

export const getDdlSection = createAsyncThunk('riskQuestion/getDdlSection', async () => {
  const res = await RiskProfileService.section();
  return res;
});
export const riskQuestionSlice = createSlice({
  name: 'riskQuestion',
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
      .addCase(createData.pending, (state) => {
        state.statusSubmit = STSLICE.loading;
      })
      .addCase(createData.fulfilled, (state, action) => {
        state.statusSubmit = STSLICE.success;
      })
      .addCase(createData.rejected, (state) => {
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
      .addCase(getDdlSection.pending, (state) => {
        state.statusDdlSection = STSLICE.loading;
      })
      .addCase(getDdlSection.fulfilled, (state, action) => {
        state.statusDdlSection = STSLICE.success;
        state.ddlSection = action?.payload;
      })
      .addCase(getDdlSection.rejected, (state) => {
        state.statusDdlSection = STSLICE.error;
      });
  },
});

export const { resetData, setFilter } = riskQuestionSlice.actions;
const riskQuestionReducer = riskQuestionSlice.reducer;
export default riskQuestionReducer;
