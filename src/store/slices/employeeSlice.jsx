import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  search: "",
  filterStatus: null,
  currentPage: 1,
  currentEmployee: null,
};

const employeeSlice = createSlice({
  name: "employee",
  initialState,
  reducers: {
    setSearch: (state, action) => {
      state.search = action.payload;
    },
    setFilterStatus: (state, action) => {
      state.filterStatus = action.payload;
    },
    setCurrentPage: (state, action) => {
      state.currentPage = action.payload;
    },
    setCurrentEmployee: (state, action) => {
      state.currentEmployee = action.payload;
    },
  },
});

export const { setSearch, setFilterStatus, setCurrentPage, setCurrentEmployee } = employeeSlice.actions;
export const showSearch = (state) => state.employee.search;
export const showFilterStatus = (state) => state.employee.filterStatus;
export const showCurrentPage = (state) => state.employee.currentPage;
export const showCurrentEmployee = (state) => state.employee.currentEmployee;
export default employeeSlice.reducer;
