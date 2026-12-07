// store.js

import { configureStore } from '@reduxjs/toolkit';
import rootReducer from '@/stores/reducers.js';

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredPaths: ['payload'],
      },
    }),
});

export default store;
