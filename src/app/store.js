import { configureStore } from "@reduxjs/toolkit";
import authReducer        from "../features/auth/authSlice";
import datasourceReducer  from "../features/datasources/datasourceSlice";
import projectReducer     from "../features/projects/projectSlice";
import userReducer        from "../features/users/userSlice";

export const store = configureStore({
  reducer: {
    auth:        authReducer,
    users:       userReducer,
    projects:    projectReducer,
    datasources: datasourceReducer,
  },
});
