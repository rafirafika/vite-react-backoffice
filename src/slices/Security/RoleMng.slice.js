import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { RoleService } from '@/services';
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
  allMenu: [],
  roleMenu: [],
  statusList: '',
  statusDetail: '',
  statusSubmit: '',
  statusDelete: '',
  statusAllMenu: '',
  statusRoleMenu: '',
};

export const getList = createAsyncThunk('roleMng/getList', async (payload) => {
  const res = await RoleService.list(payload);
  return res;
});
export const getAllMenu = createAsyncThunk('roleMng/getAllMenu', async () => {
  const res = await RoleService.allMenu();
  return res;
});
export const getRoleMenu = createAsyncThunk('roleMng/getRoleMenu', async (payload) => {
  const res = await RoleService.menuRole(payload);
  return res;
});
export const getDetail = createAsyncThunk('roleMng/getDetail', async (payload) => {
  const res = await RoleService.detail(payload);
  return res;
});
export const createData = createAsyncThunk('roleMng/createData', async (payload) => {
  const res = await RoleService.create(payload);
  return res;
});
export const updateData = createAsyncThunk('roleMng/updateData', async (payload) => {
  const res = await RoleService.update(payload);
  return res;
});
export const deleteData = createAsyncThunk('roleMng/deleteData', async (payload) => {
  const res = await RoleService.remove(payload);
  return res;
});
export const roleMngSlice = createSlice({
  name: 'roleMng',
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
      .addCase(getAllMenu.pending, (state) => {
        state.statusAllMenu = STSLICE.loading;
      })
      .addCase(getAllMenu.fulfilled, (state, action) => {
        state.statusAllMenu = STSLICE.success;
        state.allMenu = action?.payload ?? {};
      })
      .addCase(getAllMenu.rejected, (state) => {
        state.statusAllMenu = STSLICE.error;
      })
      .addCase(getRoleMenu.pending, (state) => {
        state.statusRoleMenu = STSLICE.loading;
      })
      .addCase(getRoleMenu.fulfilled, (state, action) => {
        state.statusRoleMenu = STSLICE.success;
        state.roleMenu = action?.payload ?? {};
      })
      .addCase(getRoleMenu.rejected, (state) => {
        state.statusRoleMenu = STSLICE.error;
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

export const { resetData, setFilter } = roleMngSlice.actions;
const roleMngReducer = roleMngSlice.reducer;
export default roleMngReducer;
