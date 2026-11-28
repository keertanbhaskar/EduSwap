import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import liveSessionsReducer from "./liveSessionsSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    liveSessions: liveSessionsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
