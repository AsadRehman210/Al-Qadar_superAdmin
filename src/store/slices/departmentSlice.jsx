import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { erpUrls } from "global/config";
import { erpGet, erpPost, erpPut, erpDelete, isEmptyListResponse, buildQuery } from "api/erpClient";

// Live Departments (backend: /api/department). super_admin can READ every
// tenant's departments (optionally narrowed with adminId / merchantId);
// writes are admin/merchant-only on the backend, so write thunks surface the
// API's rejection message to the caller.
const initialState = {
  list: [],
  totalRecords: 0,
  current: null,
  currentLoading: false,
  loading: false,
  error: null,
};

export const fetchDepartments = createAsyncThunk(
  "department/fetchAll",
  async (params, { rejectWithValue }) => {
    const query = buildQuery({ page: 1, limit: 1000, ...params });
    const response = await erpGet(`${erpUrls.departments}?${query}`);
    if (isEmptyListResponse(response)) return { result: [], total_records: 0 };
    if (!response?.success) return rejectWithValue(response?.message);
    return response;
  },
);

export const fetchDepartmentById = createAsyncThunk(
  "department/fetchById",
  async (id, { rejectWithValue }) => {
    const response = await erpGet(`${erpUrls.departments}/${id}`);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const createDepartment = createAsyncThunk(
  "department/create",
  async (data, { rejectWithValue }) => {
    const response = await erpPost(erpUrls.departments, data);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const updateDepartment = createAsyncThunk(
  "department/update",
  async ({ id, data }, { rejectWithValue }) => {
    const response = await erpPut(`${erpUrls.departments}/${id}`, data);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const deleteDepartment = createAsyncThunk(
  "department/delete",
  async (id, { rejectWithValue }) => {
    const response = await erpDelete(`${erpUrls.departments}/${id}`);
    if (!response?.success) return rejectWithValue(response?.message);
    return id;
  },
);

const departmentSlice = createSlice({
  name: "department",
  initialState,
  reducers: {
    clearCurrentDepartment: (state) => {
      state.current = null;
      state.currentLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDepartments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.result || [];
        state.totalRecords = action.payload.total_records || 0;
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.loading = false;
        state.list = [];
        state.totalRecords = 0;
        state.error = action.payload;
      })
      .addCase(fetchDepartmentById.pending, (state) => {
        state.currentLoading = true;
      })
      .addCase(fetchDepartmentById.fulfilled, (state, action) => {
        state.currentLoading = false;
        state.current = action.payload;
      })
      .addCase(fetchDepartmentById.rejected, (state) => {
        state.currentLoading = false;
      })
      .addCase(createDepartment.fulfilled, (state, action) => {
        if (action.payload) state.list.unshift(action.payload);
      })
      .addCase(updateDepartment.fulfilled, (state, action) => {
        const idx = state.list.findIndex((d) => d.id === action.payload?.id);
        if (idx !== -1) state.list[idx] = action.payload;
        state.current = action.payload;
      })
      .addCase(deleteDepartment.fulfilled, (state, action) => {
        state.list = state.list.filter((d) => d.id !== action.payload);
      });
  },
});

export const { clearCurrentDepartment } = departmentSlice.actions;
export const showDepartments = (state) => state.department.list;
export const showDepartmentsTotal = (state) => state.department.totalRecords;
export const showDepartmentsLoading = (state) => state.department.loading;
export const showCurrentDepartment = (state) => state.department.current;
export const showCurrentDepartmentLoading = (state) => state.department.currentLoading;
export default departmentSlice.reducer;
