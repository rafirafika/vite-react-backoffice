import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { LovService } from '@/services';
import { STSLICE } from '@/utils/constant';
const initialState = {
  stCity: '',
  lovCity: [],
  stState: '',
  lovState: [],
  stCountry: '',
  lovCountry: [],
  stModActLog: '',
  lovModActLog: [],
  stAreaCode: '',
  lovAreaCode: [],
  lovCustomerSt: [],
  stCustomerSt: '',
  lovFundAsset: [],
  stFundAsset: '',
  lovFundType: [],
  stFundType: '',
  stModApprv: '',
  lovModApprv: [],
  lovHostCtryPhoneArea: [],
  stHostCtryPhoneArea: '',
};

export const getLovCountry = createAsyncThunk('lov/getLovCountry', async (payload) => {
  const res = LovService.listLovV3({ module: 'country', parameter: payload });
  return res;
});
export const getLovState = createAsyncThunk('lov/getLovState', async (payload) => {
  const res = LovService.listLovV3({ module: 'state', parameter: payload });
  return res;
});
export const getLovCity = createAsyncThunk('lov/getLovCity', async (payload) => {
  const res = LovService.listLovV3({ module: 'city', parameter: payload });
  return res;
});
export const getLovModActLog = createAsyncThunk('lov/getLovModActLog', async (payload) => {
  const res = LovService.listLovV1({ module: 'activity_log_modules', parameter: payload });
  return res;
});
export const getLovModApproval = createAsyncThunk('lov/getLovModApproval', async (payload) => {
  const res = LovService.listLovV1({ module: 'approval_task_modules', parameter: payload });
  return res;
});
export const getAreaCode = createAsyncThunk('lov/getAreaCode', async (payload) => {
  const res = LovService.listLovV3({ module: 'country_phone_code', parameter: payload });
  return res;
});
export const getLovHostCtryPhoneArea = createAsyncThunk(
  'lov/getLovHostCtryPhoneArea',
  async (payload) => {
    const res = LovService.listLovHostMap({ moduleName: 'country_phone_code' });
    return res;
  }
);
export const getLovFundAsset = createAsyncThunk('lov/getLovFundAsset', async (payload) => {
  const res = LovService.listLovV1({ module: 'fund_assets_class', parameter: payload });
  return res;
});
export const getLovFundType = createAsyncThunk('lov/getLovFundType', async (payload) => {
  const res = LovService.listLovV1({ module: 'fund_type', parameter: payload });
  return res;
});
export const getCustomerStatus = createAsyncThunk('lov/getCustomerStatus', async (payload) => {
  const res = LovService.listLovV3({ module: 'customer_status', parameter: payload });
  return res;
});
export const lovSlice = createSlice({
  name: 'lov',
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
  },
  extraReducers: (builder) => {
    builder
      .addCase(getLovCountry.pending, (state) => {
        state.stCountry = STSLICE.loading;
      })
      .addCase(getLovCountry.fulfilled, (state, action) => {
        state.stCountry = STSLICE.success;
        state.lovCountry = action?.payload ?? [];
      })
      .addCase(getLovCountry.rejected, (state) => {
        state.stCountry = STSLICE.error;
      })
      .addCase(getLovState.pending, (state) => {
        state.stState = STSLICE.loading;
      })
      .addCase(getLovState.fulfilled, (state, action) => {
        state.stState = STSLICE.success;
        state.lovState = action?.payload ?? [];
      })
      .addCase(getLovState.rejected, (state) => {
        state.stState = STSLICE.error;
      })
      .addCase(getLovCity.pending, (state) => {
        state.stCity = STSLICE.loading;
      })
      .addCase(getLovCity.fulfilled, (state, action) => {
        state.stCity = STSLICE.success;
        state.lovCity = action?.payload ?? [];
      })
      .addCase(getLovCity.rejected, (state) => {
        state.stCity = STSLICE.error;
      })
      .addCase(getLovModActLog.pending, (state) => {
        state.stModActLog = STSLICE.loading;
      })
      .addCase(getLovModActLog.fulfilled, (state, action) => {
        state.stModActLog = STSLICE.success;
        state.lovModActLog = action?.payload?.data ?? [];
      })
      .addCase(getLovModActLog.rejected, (state) => {
        state.stModActLog = STSLICE.error;
      })
      .addCase(getLovModApproval.pending, (state) => {
        state.stModApprv = STSLICE.loading;
      })
      .addCase(getLovModApproval.fulfilled, (state, action) => {
        state.stModApprv = STSLICE.success;
        state.lovModApprv = action?.payload?.data ?? [];
      })
      .addCase(getLovModApproval.rejected, (state) => {
        state.stModApprv = STSLICE.error;
      })
      .addCase(getAreaCode.pending, (state) => {
        state.stAreaCode = STSLICE.loading;
      })
      .addCase(getAreaCode.fulfilled, (state, action) => {
        state.stAreaCode = STSLICE.success;
        state.lovAreaCode = action?.payload ?? [];
      })
      .addCase(getAreaCode.rejected, (state) => {
        state.stAreaCode = STSLICE.error;
      })
      .addCase(getLovHostCtryPhoneArea.pending, (state) => {
        state.stHostCtryPhoneArea = STSLICE.loading;
      })
      .addCase(getLovHostCtryPhoneArea.fulfilled, (state, action) => {
        state.stHostCtryPhoneArea = STSLICE.success;
        state.lovHostCtryPhoneArea = action?.payload ?? [];
      })
      .addCase(getLovHostCtryPhoneArea.rejected, (state) => {
        state.stHostCtryPhoneArea = STSLICE.error;
      })
      .addCase(getCustomerStatus.pending, (state) => {
        state.stCustomerSt = STSLICE.loading;
      })
      .addCase(getCustomerStatus.fulfilled, (state, action) => {
        state.stCustomerSt = STSLICE.success;
        state.lovCustomerSt = action?.payload ?? [];
      })
      .addCase(getCustomerStatus.rejected, (state) => {
        state.stCustomerSt = STSLICE.error;
      })
      .addCase(getLovFundAsset.pending, (state) => {
        state.stFundAsset = STSLICE.loading;
      })
      .addCase(getLovFundAsset.fulfilled, (state, action) => {
        state.stFundAsset = STSLICE.success;
        state.lovFundAsset = action?.payload?.data ?? [];
      })
      .addCase(getLovFundAsset.rejected, (state) => {
        state.stFundAsset = STSLICE.error;
      })
      .addCase(getLovFundType.pending, (state) => {
        state.stFundType = STSLICE.loading;
      })
      .addCase(getLovFundType.fulfilled, (state, action) => {
        state.stFundType = STSLICE.success;
        state.lovFundType = action?.payload?.data ?? [];
      })
      .addCase(getLovFundType.rejected, (state) => {
        state.stFundType = STSLICE.error;
      });
  },
});

export const { resetData } = lovSlice.actions;
const lovReducer = lovSlice.reducer;
export default lovReducer;
