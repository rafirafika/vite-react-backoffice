import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { AuthService } from '@/services';
const initialState = {
  user: {
    name: 'Admin',
    last_login: '',
  },
  statusLogin: '',
  statusLogout: '',
  respLogin: {},
  respToken: {},
  statusGetToken: '',
};

export const login = createAsyncThunk('Auth/login', async () => {
  const res = AuthService.login();
  return res;
});

export const getToken = createAsyncThunk('Auth/getToken', async () => {
  const res = AuthService.getToken();
  return res;
});

export const logout = createAsyncThunk('Auth/logout', async () => {
  const res = AuthService.logout();
  return res;
});

export const authSlice = createSlice({
  name: 'auth',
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
    setUser: (state, action) => {
      const payload = action.payload;
      state.user = payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.statusLogin = 'loading';
      })
      .addCase(login.fulfilled, (state, action) => {
        state.statusLogin = 'success';
        state.user.name = action?.payload?.name;
      })
      .addCase(login.rejected, (state) => {
        state.statusLogin = 'error';
      })
      .addCase(logout.pending, (state) => {
        state.statusLogout = 'loading';
      })
      .addCase(logout.fulfilled, (state, action) => {
        state.statusLogout = 'success';
      })
      .addCase(logout.rejected, (state) => {
        state.statusLogout = 'error';
      })
      .addCase(getToken.pending, (state) => {
        state.statusGetToken = 'loading';
      })
      .addCase(getToken.fulfilled, (state, action) => {
        state.statusGetToken = 'success';
        state.respToken = action?.payload;
      })
      .addCase(getToken.rejected, (state) => {
        state.statusGetToken = 'error';
      });
  },
});

export const { resetData, setUser } = authSlice.actions;
const authReducer = authSlice.reducer;
export default authReducer;
