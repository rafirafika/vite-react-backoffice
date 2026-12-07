import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { CustomerService } from '@/services';
import { STSLICE } from '@/utils/constant';
import { nanoid } from 'nanoid';

const initialState = {
  filter: {
    page: 1,
    idNo: '',
    fullName: '',
    email: '',
    status: '',
  },
  epf: {},
  list: {},
  detail: {},
  portfolio: {},
  riskProfile: {},
  accountStatus: {},
  respPostalCode: {},
  statusAcc: '',
  statusEpf: '',
  statusList: '',
  statusDetail: '',
  statusUnlock: '',
  statusSubmit: '',
  statusPortfolio: '',
  statusPostalCode: '',
  statusRiskProfile: '',
};

export const getList = createAsyncThunk('custManagement/getList', async (payload) => {
  const res = await CustomerService.list(payload);
  return res;
});
export const getDetail = createAsyncThunk('custManagement/getDetail', async (payload) => {
  const res = await CustomerService.detailEcddStatus(payload);
  return res;
});
export const getPortfolio = createAsyncThunk('custManagement/getPortfolio', async (payload) => {
  const res = await CustomerService.portfolio(payload);
  return res;
});
export const getEPF = createAsyncThunk('custManagement/getEPF', async (payload) => {
  const res = await CustomerService.epf(payload);
  return res;
});
export const editCustomer = createAsyncThunk('custManagement/editCustomer', async (payload) => {
  const res = await CustomerService.editCustomerInfo(payload);
  return res;
});
export const getRiskProfile = createAsyncThunk('custManagement/getRiskProfile', async (payload) => {
  const res = await CustomerService.riskProfile(payload);
  return res;
});
export const unlockCustomer = createAsyncThunk('custManagement/unlockCustomer', async (payload) => {
  const res = await CustomerService.unlock(payload);
  return res;
});
export const getAccStatus = createAsyncThunk('custManagement/getAccStatus', async (payload) => {
  const res = await CustomerService.accStatus(payload);
  return res;
});
export const checkPostalCode = createAsyncThunk(
  'custManagement/checkPostalCode',
  async (payload) => {
    const res = await CustomerService.checkPostalCode(payload);
    return res;
  }
);
export const custManagementSlice = createSlice({
  name: 'custManagement',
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
      .addCase(getPortfolio.pending, (state) => {
        state.statusPortfolio = STSLICE.loading;
      })
      .addCase(getPortfolio.fulfilled, (state, action) => {
        state.statusPortfolio = STSLICE.success;
        state.portfolio = {
          portfolioSummary: action?.payload?.portfolioSummary ?? {},
          portfolioDetails: action?.payload?.portfolioDetails?.map((item, index) => ({
            idLocal: `${index}${nanoid(6)}`,
            ...item,
          })),
        };
      })
      .addCase(getPortfolio.rejected, (state) => {
        state.statusPortfolio = STSLICE.error;
      })
      .addCase(getEPF.pending, (state) => {
        state.statusEpf = STSLICE.loading;
      })
      .addCase(getEPF.fulfilled, (state, action) => {
        state.statusEpf = STSLICE.success;
        state.epf = {
          portfolioSummary: action?.payload?.portfolioSummary ?? {},
          portfolioDetails: action?.payload?.portfolioDetails?.map((item, index) => ({
            idLocal: `${index}${nanoid(6)}`,
            ...item,
          })),
        };
      })
      .addCase(getEPF.rejected, (state) => {
        state.statusEpf = STSLICE.error;
      })
      .addCase(getRiskProfile.pending, (state) => {
        state.statusRiskProfile = STSLICE.loading;
      })
      .addCase(getRiskProfile.fulfilled, (state, action) => {
        state.statusRiskProfile = STSLICE.success;
        state.riskProfile = action?.payload ?? {};
      })
      .addCase(getRiskProfile.rejected, (state) => {
        state.statusRiskProfile = STSLICE.error;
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
      .addCase(editCustomer.pending, (state) => {
        state.statusSubmit = STSLICE.loading;
      })
      .addCase(editCustomer.fulfilled, (state, action) => {
        state.statusSubmit = STSLICE.success;
      })
      .addCase(editCustomer.rejected, (state) => {
        state.statusSubmit = STSLICE.error;
      })
      .addCase(unlockCustomer.pending, (state) => {
        state.statusUnlock = STSLICE.loading;
      })
      .addCase(unlockCustomer.fulfilled, (state, action) => {
        state.statusUnlock = STSLICE.success;
      })
      .addCase(unlockCustomer.rejected, (state) => {
        state.statusUnlock = STSLICE.error;
      })
      .addCase(getAccStatus.pending, (state) => {
        state.statusAcc = STSLICE.loading;
      })
      .addCase(getAccStatus.fulfilled, (state, action) => {
        state.statusAcc = STSLICE.success;
        state.accountStatus = action?.payload ?? {};
      })
      .addCase(getAccStatus.rejected, (state) => {
        state.statusAcc = STSLICE.error;
      })
      .addCase(checkPostalCode.pending, (state) => {
        state.statusPostalCode = STSLICE.loading;
      })
      .addCase(checkPostalCode.fulfilled, (state, action) => {
        state.statusPostalCode = STSLICE.success;
        state.respPostalCode = action?.payload ?? {};
      })
      .addCase(checkPostalCode.rejected, (state) => {
        state.statusPostalCode = STSLICE.error;
      });
  },
});

export const { resetData, setFilter, setFilterPortfolio } = custManagementSlice.actions;
const custManagementReducer = custManagementSlice.reducer;
export default custManagementReducer;
