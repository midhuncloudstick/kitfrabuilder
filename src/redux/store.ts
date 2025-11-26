import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import userReducer from "./slices/userSlice";
import profileReducer from "@/redux/slices/ProfileSlice";
import themeReducer from "@/redux/slices/themeSlice";
import taskReducer from "@/redux/slices/TaskSlice";
import departmentReducer from "@/redux/slices/deparmentSlice";
import rolesReducer from "@/redux/slices/deparmentSlice"
import regionReducer from "@/redux/slices/regionSlice"
import authReducer from './slices/authSlice'
import agenciesReducer from './slices/agenciesSlice'
import projectReducer from './slices/projectSlice'
import milestonReducer from './slices/milestoneSlice'
import permissionReducer from './slices/permissionSlice'
import subtaskReducer from './slices/subTaskSlice'
import ticketReducer from './slices/TicketSlice'
import dashboardReducer from './slices/dashBoardSlice'
import reportReducer from './slices/reportSlice';
import galleryReducer from './slices/gallerySlice';

// Redux Persist Configuration

const persistConfig = {
  key: "root",
  storage,
};

const persistedReducer = persistReducer(persistConfig, userReducer);

export const store = configureStore({
  reducer: {
    dashboard:dashboardReducer,
    gallery:galleryReducer,
    user: persistedReducer,
    profile: profileReducer,
    theme: themeReducer,
    tasks: taskReducer,
    subtasks: subtaskReducer,
    region:regionReducer,
    departments: departmentReducer,
    roles:rolesReducer,
    auth:authReducer,
    agencies:agenciesReducer,
    project:projectReducer,
    mileston:milestonReducer,
    permission:permissionReducer,
    ticket:ticketReducer,
    report:reportReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

// Create persistor
export const persistor = persistStore(store);

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
