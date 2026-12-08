import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { erpUrls } from "global/config";
import { erpGet, erpPost, erpPut, isEmptyListResponse, buildQuery } from "api/erpClient";

// Live Designations (backend: /api/designation). super_admin can READ every
// tenant's designations (optionally narrowed with adminId / merchantId);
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

export const fetchDesignations = createAsyncThunk(
  "designation/fetchAll",
  async (params, { rejectWithValue }) => {
    const query = buildQuery({ page: 1, limit: 1000, ...params });
    const response = await erpGet(`${erpUrls.designations}?${query}`);
    if (isEmptyListResponse(response)) return { result: [], total_records: 0 };
    if (!response?.success) return rejectWithValue(response?.message);
    return response;
  },
);

export const fetchDesignationById = createAsyncThunk(
  "designation/fetchById",
  async (id, { rejectWithValue }) => {
    const response = await erpGet(`${erpUrls.designations}/${id}`);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const createDesignation = createAsyncThunk(
  "designation/create",
  async (data, { rejectWithValue }) => {
    const response = await erpPost(erpUrls.designations, data);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const updateDesignation = createAsyncThunk(
  "designation/update",
  async ({ id, data }, { rejectWithValue }) => {
    const response = await erpPut(`${erpUrls.designations}/${id}`, data);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

const designationSlice = createSlice({
  name: "designation",
  initialState,
  reducers: {
    clearCurrentDesignation: (state) => {
      state.current = null;
      state.currentLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDesignations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDesignations.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.result || [];
        state.totalRecords = action.payload.total_records || 0;
      })
      .addCase(fetchDesignations.rejected, (state, action) => {
        state.loading = false;
        state.list = [];
        state.totalRecords = 0;
        state.error = action.payload;
      })
      .addCase(fetchDesignationById.pending, (state) => {
        state.currentLoading = true;
      })
      .addCase(fetchDesignationById.fulfilled, (state, action) => {
        state.currentLoading = false;
        state.current = action.payload;
      })
      .addCase(fetchDesignationById.rejected, (state) => {
        state.currentLoading = false;
      })
      .addCase(createDesignation.fulfilled, (state, action) => {
        if (action.payload) state.list.unshift(action.payload);
      })
      .addCase(updateDesignation.fulfilled, (state, action) => {
        const idx = state.list.findIndex((d) => d.id === action.payload?.id);
        if (idx !== -1) state.list[idx] = action.payload;
        state.current = action.payload;
      });
  },
});

export const { clearCurrentDesignation } = designationSlice.actions;
export const showDesignations = (state) => state.designation.list;
export const showDesignationsTotal = (state) => state.designation.totalRecords;
export const showDesignationsLoading = (state) => state.designation.loading;
export const showCurrentDesignation = (state) => state.designation.current;
export const showCurrentDesignationLoading = (state) => state.designation.currentLoading;
export default designationSlice.reducer;
