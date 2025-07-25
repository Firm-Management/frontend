import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { persistReducer, persistStore } from "redux-persist";
import storage from "redux-persist/lib/storage";
import { billBookApi } from "./api/bill-book-api";
import { logout, userSlice } from "./slices/UserSlice";

const persistConfig = {
  key: "root",
  storage,
  whitelist: [userSlice.name],
};

const appReducer = combineReducers({
  [billBookApi.reducerPath]: billBookApi.reducer,
  [userSlice.name]: userSlice.reducer,
});

// Root reducer to reset state on logout
const rootReducer = (
  state: ReturnType<typeof appReducer> | undefined,
  action: any
) => {
  if (action.type === logout.type) {
    // Clear persisted state on logout
    state = undefined;
  }
  return appReducer(state, action);
};

// Persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Disable warnings for non-serializable state in redux-persist
    }).concat(billBookApi.middleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
