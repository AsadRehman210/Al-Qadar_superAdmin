import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  sidebar: false,
};

const headerSlice = createSlice({
  name: "header",
  initialState,
  reducers: {
    toggleSidebar: (state, action) => {
      state.sidebar = action.payload;
    },
  },
});

export const { toggleSidebar } = headerSlice.actions;
export const showSidebar = (state) => state.header.sidebar;

export default headerSlice.reducer;
