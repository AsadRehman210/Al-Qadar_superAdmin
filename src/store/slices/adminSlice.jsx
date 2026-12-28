import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { erpUrls } from "global/config";
import { erpGet, erpPost, erpPut, erpPatch, isEmptyListResponse, buildQuery } from "api/erpClient";

const initialState = {
  list: [],
  total: 0,
  listLoading: false,
  summary: { totalAdmins: 0, activeAdmins: 0, totalMerchants: 0 },
  current: null,
  paymentHistory: [],
  loading: false,
  error: null,
};

export const fetchAdmins = createAsyncThunk(
  "admin/fetchAll",
  async (params, { rejectWithValue }) => {
    const query = buildQuery({ page: 1, limit: 10, ...params });
    const response = await erpGet(`${erpUrls.admins}?${query}`);
    if (isEmptyListResponse(response)) return { result: [], total_records: 0 };
    if (!response?.success) return rejectWithValue(response?.message);
    return response;
  },
);

export const fetchAdminsSummary = createAsyncThunk(
  "admin/fetchSummary",
  async (_arg, { rejectWithValue }) => {
    const response = await erpGet(`${erpUrls.admins}/summary`);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const fetchAdminById = createAsyncThunk(
  "admin/fetchById",
  async (id, { rejectWithValue }) => {
    const response = await erpGet(`${erpUrls.admins}/${id}`);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const createAdminErp = createAsyncThunk(
  "admin/create",
  async (data, { rejectWithValue }) => {
    const response = await erpPost(erpUrls.admins, data);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const updateAdminErp = createAsyncThunk(
  "admin/update",
  async ({ id, data }, { rejectWithValue }) => {
    const response = await erpPut(`${erpUrls.admins}/${id}`, data);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const activateAdminErp = createAsyncThunk(
  "admin/activate",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await erpPatch(`${erpUrls.admins}/${id}/activate`, { reason });
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const deactivateAdminErp = createAsyncThunk(
  "admin/deactivate",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await erpPatch(`${erpUrls.admins}/${id}/deactivate`, { reason });
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const unlockAdminErp = createAsyncThunk(
  "admin/unlock",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await erpPatch(`${erpUrls.admins}/${id}/unlock`, { reason });
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const unlockOpeningStockAdminErp = createAsyncThunk(
  "admin/unlockOpeningStock",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await erpPatch(`${erpUrls.admins}/${id}/unlock-opening-stock`, { reason });
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const recordAdminPayment = createAsyncThunk(
  "admin/recordPayment",
  async ({ id, data }, { rejectWithValue }) => {
    const response = await erpPost(`${erpUrls.admins}/${id}/payment`, data);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const fetchAdminPaymentHistory = createAsyncThunk(
  "admin/fetchPaymentHistory",
  async (id, { rejectWithValue }) => {
    const response = await erpGet(`${erpUrls.admins}/${id}/payment`);
    if (isEmptyListResponse(response)) return [];
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

const upsertList = (state, admin) => {
  if (!admin) return;
  const idx = state.list.findIndex((a) => a.id === admin.id);
  if (idx !== -1) state.list[idx] = admin;
  if (state.current?.id === admin.id) state.current = admin;
};

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearAdminPaymentHistory: (state) => {
      state.paymentHistory = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdmins.pending, (state) => { state.listLoading = true; })
      .addCase(fetchAdmins.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload.result || [];
        state.total = action.payload.total_records || 0;
      })
      .addCase(fetchAdmins.rejected, (state) => {
        state.listLoading = false;
        state.list = [];
        state.total = 0;
      })
      .addCase(fetchAdminsSummary.fulfilled, (state, action) => {
        if (action.payload) state.summary = action.payload;
      })
      .addCase(fetchAdminById.pending, (state) => { state.loading = true; })
      .addCase(fetchAdminById.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchAdminById.rejected, (state) => { state.loading = false; })
      .addCase(createAdminErp.fulfilled, (state, action) => {
        if (action.payload) state.list.unshift(action.payload);
      })
      .addCase(fetchAdminPaymentHistory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAdminPaymentHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentHistory = action.payload || [];
      })
      .addCase(fetchAdminPaymentHistory.rejected, (state) => {
        state.loading = false;
        state.paymentHistory = [];
      })
      .addMatcher(
        (action) =>
          [
            updateAdminErp.fulfilled.type,
            activateAdminErp.fulfilled.type,
            deactivateAdminErp.fulfilled.type,
            unlockAdminErp.fulfilled.type,
            unlockOpeningStockAdminErp.fulfilled.type,
            recordAdminPayment.fulfilled.type,
          ].includes(action.type),
        (state, action) => {
          // recordAdminPayment resolves with a payment record, not an
          // admin — everything else here resolves with the admin itself.
          if (action.type === recordAdminPayment.fulfilled.type) return;
          upsertList(state, action.payload);
        },
      );
  },
});

export const { clearAdminPaymentHistory } = adminSlice.actions;
export const showAdminPaymentHistory = (state) => state.admin.paymentHistory;
export const showAdmins = (state) => state.admin.list;
export const showAdminsTotal = (state) => state.admin.total;
export const showAdminsListLoading = (state) => state.admin.listLoading;
export const showAdminsSummary = (state) => state.admin.summary;
export const showCurrentAdmin = (state) => state.admin.current;
export const showAdminLoading = (state) => state.admin.loading;
// Checks the freshly-fetched single record first, then the current page's
// list — same lookup order as the admin app's merchantSlice.
export const showAdminById = (id) => (state) =>
  (state.admin.current?.id === id ? state.admin.current : null) ||
  state.admin.list.find((a) => a.id === id) ||
  null;
export default adminSlice.reducer;
