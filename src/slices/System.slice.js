import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isNavbarOpen: true,
};

export const systemSlice = createSlice({
  name: 'system',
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
    toggleNavbar: (state, action) => {
      const payload = action.payload;
      state.isNavbarOpen = payload;
    },
  },
});

export const { resetData, toggleNavbar } = systemSlice.actions;
const systemReducer = systemSlice.reducer;
export default systemReducer;
