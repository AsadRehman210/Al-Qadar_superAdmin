import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { erpUrls } from "global/config";
import { erpGet, erpPost, isEmptyListResponse } from "api/erpClient";

// Minimal live Salary access for the Employee detail / Add Employee flow.
// Salary has no flat list endpoint on the backend — every lookup is scoped to
// one employee, so these thunks take an employeeId. Reads are open to
// super_admin; creating a salary is admin/merchant-only on the backend.
const initialState = {
  current: null,
  loading: false,
  error: null,
};

export const fetchCurrentSalary = createAsyncThunk(
  "salary/fetchCurrent",
  async (employeeId, { rejectWithValue }) => {
    const response = await erpGet(`${erpUrls.salaries}/employee/${employeeId}`);
    if (isEmptyListResponse(response)) return null;
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const createSalary = createAsyncThunk(
  "salary/create",
  async (data, { rejectWithValue }) => {
    const response = await erpPost(erpUrls.salaries, data);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

const salarySlice = createSlice({
  name: "salary",
  initialState,
  reducers: {
    clearCurrentSalary: (state) => {
      state.current = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentSalary.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCurrentSalary.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchCurrentSalary.rejected, (state, action) => {
        state.loading = false;
        state.current = null;
        state.error = action.payload;
      })
      .addCase(createSalary.fulfilled, (state, action) => {
        state.current = action.payload;
      });
  },
});

export const { clearCurrentSalary } = salarySlice.actions;
export const showCurrentSalary = (state) => state.salary.current;
export const showSalaryLoading = (state) => state.salary.loading;
export default salarySlice.reducer;
