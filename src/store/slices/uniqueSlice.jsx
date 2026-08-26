import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const initialState = {
  userData: {},
  token: "",
  email: "",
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
    },
    clearUserData: (state) => {
      state.userData = {};
    },
    addUserData: (state, action) => {
      state.userData = action.payload;
    },
    addToken: (state, action) => {
      state.token = action.payload;
    },
    addEmail: (state, action) => {
      state.email = action.payload;
    },
  },
});

export const { clearToken, clearUserData, addUserData, addToken, addEmail } =
  uniqueSlice.actions;

export const showUserData = (state) => state.unique.userData;
export const showToken = (state) => state.unique.token;
export const showEmail = (state) => state.unique.email;

export default uniqueSlice.reducer;
