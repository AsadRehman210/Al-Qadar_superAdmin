import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const initialState = {
  userData: {},
  token: "",
  // True once this page load has the profile / permissions from the API
  // (login or /auth/me). Never stored — a reload starts false.
  sessionReady: false,
  userRoles: [],
};

export const clearLoginData = createAsyncThunk(
  "unique/clearLoginData",
  async ({ navigate }, { dispatch }) => {
    dispatch(clearToken());
    dispatch(clearUserData());
    navigate("/");
  },
);

const uniqueSlice = createSlice({
  name: "unique",
  initialState,
  reducers: {
    clearToken: (state) => {
      state.token = "";
      state.sessionReady = false;
    },
    clearUserData: (state) => {
      state.userData = {};
      state.userRoles = [];
      state.sessionReady = false;
    },
    addUserData: (state, action) => {
      state.userData = action.payload;
      state.sessionReady = true;
    },
    // /auth/me finished without a profile (offline, token already rejected):
    // stop waiting; the request layer handles a dead session.
    markSessionChecked: (state) => {
      state.sessionReady = true;
    },
    addToken: (state, action) => {
      state.token = action.payload;
    },
    addUserRoles: (state, action) => {
      state.userRoles = action.payload;
    },
  },
});

export const { clearToken, clearUserData, addUserData, addToken, markSessionChecked, addUserRoles } =
  uniqueSlice.actions;

export const showUserData = (state) => state.unique.userData;
export const showToken = (state) => state.unique.token;
export const showSessionReady = (state) => state.unique.sessionReady;
export const showUserRoles = (state) => state.unique.userRoles;

export default uniqueSlice.reducer;
