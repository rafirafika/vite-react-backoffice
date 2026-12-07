import { EcddApprovalService, CustomerService } from '@/services';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { STSLICE } from '@/utils/constant';
const initialState = {
  filter: {
    page: 1,
    idNo: '',
    fullName: '',
    submitDate: '',
  },

  list: {},
  detail: {},
  listDoc: [],
  respSubmit: {},
  statusList: '',
  statusUpdDoc: '',
  statusSubmit: '',
  statusDetail: '',
  statusListDoc: '',
  statusDownload: '',
  statusDeleteDoc: '',
};

export const getList = createAsyncThunk('dueDiligence/getList', async (payload) => {
  const res = await EcddApprovalService.list(payload);
  return res;
});
export const getDetail = createAsyncThunk('dueDiligence/getDetail', async (payload) => {
  const res = await CustomerService.detailEcddStatus(payload);
  return res;
});
export const getListDoc = createAsyncThunk('dueDiligence/getListDoc', async (payload) => {
  const res = await EcddApprovalService.listDoc(payload);
  return res;
});

export const uploadFile = createAsyncThunk('dueDiligence/uploadFile', async (payload) => {
  const res = await EcddApprovalService.uploadDoc(payload);
  return res;
});
export const downloadFile = createAsyncThunk('dueDiligence/downloadFile', async (payload) => {
  const res = await EcddApprovalService.downloadDoc(payload);
  return res;
});
export const deleteFile = createAsyncThunk('dueDiligence/deleteFile', async (payload) => {
  const res = await EcddApprovalService.deleteDoc(payload);
  return res;
});

export const updateTask = createAsyncThunk('dueDiligence/updateTask', async (payload) => {
  const res = await EcddApprovalService.updateTask(payload);
  return res;
});
export const dueDiligenceSlice = createSlice({
  name: 'dueDiligence',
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
      .addCase(getListDoc.pending, (state) => {
        state.statusListDoc = STSLICE.loading;
      })
      .addCase(getListDoc.fulfilled, (state, action) => {
        state.statusListDoc = STSLICE.success;
        state.listDoc = action?.payload ?? [];
      })
      .addCase(getListDoc.rejected, (state) => {
        state.statusListDoc = STSLICE.error;
      })
      .addCase(uploadFile.pending, (state) => {
        state.statusUpdDoc = STSLICE.loading;
      })
      .addCase(uploadFile.fulfilled, (state, action) => {
        state.statusUpdDoc = STSLICE.success;
      })
      .addCase(uploadFile.rejected, (state) => {
        state.statusUpdDoc = STSLICE.error;
      })
      .addCase(downloadFile.pending, (state) => {
        state.statusDownload = STSLICE.loading;
      })
      .addCase(downloadFile.fulfilled, (state, action) => {
        state.statusDownload = STSLICE.success;
      })
      .addCase(downloadFile.rejected, (state) => {
        state.statusDownload = STSLICE.error;
      })
      .addCase(deleteFile.pending, (state) => {
        state.statusDeleteDoc = STSLICE.loading;
      })
      .addCase(deleteFile.fulfilled, (state, action) => {
        state.statusDeleteDoc = STSLICE.success;
      })
      .addCase(deleteFile.rejected, (state) => {
        state.statusDeleteDoc = STSLICE.error;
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

export const { resetData, setFilter } = dueDiligenceSlice.actions;
const dueDiligenceReducer = dueDiligenceSlice.reducer;
export default dueDiligenceReducer;
