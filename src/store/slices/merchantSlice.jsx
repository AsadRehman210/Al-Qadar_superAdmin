import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { erpUrls } from "global/config";
import { erpPost, erpPut, erpPatch, erpGet, isEmptyListResponse, buildQuery } from "api/erpClient";
import { DROPDOWN_PAGE_LIMIT } from "global/constant";

// Fully real — GET/POST/PUT/PATCH against the live backend (D:/start/Backend).
// Unlike the `admin` app's merchantSlice (written before PUT /api/merchant/:id
// existed), there is no fake-data fallback or local-only edit path here.
const initialState = {
  list: [],
  total: 0,
  listLoading: false,
  summary: { totalMerchants: 0, activeMerchants: 0 },
  current: null,
  paymentHistory: [],
  adminPickerOptions: [],
  loading: false,
  error: null,
};

export const fetchMerchants = createAsyncThunk(
  "merchant/fetchAll",
  async (params, { rejectWithValue }) => {
    const query = buildQuery({ page: 1, limit: 10, ...params });
    const response = await erpGet(`${erpUrls.merchants}?${query}`);
    if (isEmptyListResponse(response)) return { result: [], total_records: 0 };
    if (!response?.success) return rejectWithValue(response?.message);
    return response;
  },
);

export const fetchMerchantsSummary = createAsyncThunk(
  "merchant/fetchSummary",
  async (params, { rejectWithValue }) => {
    const query = buildQuery({ ...params });
    const response = await erpGet(`${erpUrls.merchants}/summary?${query}`);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const fetchMerchantById = createAsyncThunk(
  "merchant/fetchById",
  async (id, { rejectWithValue }) => {
    const response = await erpGet(`${erpUrls.merchants}/${id}`);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const createMerchantErp = createAsyncThunk(
  "merchant/create",
  async (data, { rejectWithValue }) => {
    const response = await erpPost(erpUrls.merchants, data);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const updateMerchantErp = createAsyncThunk(
  "merchant/update",
  async ({ id, data }, { rejectWithValue }) => {
    const response = await erpPut(`${erpUrls.merchants}/${id}`, data);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const activateMerchantErp = createAsyncThunk(
  "merchant/activate",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await erpPatch(`${erpUrls.merchants}/${id}/activate`, { reason });
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const deactivateMerchantErp = createAsyncThunk(
  "merchant/deactivate",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await erpPatch(`${erpUrls.merchants}/${id}/deactivate`, { reason });
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const unlockMerchantErp = createAsyncThunk(
  "merchant/unlock",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await erpPatch(`${erpUrls.merchants}/${id}/unlock`, { reason });
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const unlockOpeningStockMerchantErp = createAsyncThunk(
  "merchant/unlockOpeningStock",
  async ({ id, reason }, { rejectWithValue }) => {
    const response = await erpPatch(`${erpUrls.merchants}/${id}/unlock-opening-stock`, { reason });
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const linkAdminErp = createAsyncThunk(
  "merchant/linkAdmin",
  async ({ id, adminId }, { rejectWithValue }) => {
    const response = await erpPatch(`${erpUrls.merchants}/${id}/link-admin`, { adminId });
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const unlinkAdminErp = createAsyncThunk(
  "merchant/unlinkAdmin",
  async (id, { rejectWithValue }) => {
    const response = await erpPatch(`${erpUrls.merchants}/${id}/unlink-admin`, {});
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const recordMerchantPayment = createAsyncThunk(
  "merchant/recordPayment",
  async ({ id, data }, { rejectWithValue }) => {
    const response = await erpPost(`${erpUrls.merchants}/${id}/payment`, data);
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

export const fetchMerchantPaymentHistory = createAsyncThunk(
  "merchant/fetchPaymentHistory",
  async (id, { rejectWithValue }) => {
    const response = await erpGet(`${erpUrls.merchants}/${id}/payment`);
    if (isEmptyListResponse(response)) return [];
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

// Lightweight Admin lookup for the "linked admin" picker on the Add/Edit
// Merchant form — a rarely-used reassignment action, not a primary workflow,
// so a single bulk page is enough rather than a full search-paginated slice.
export const fetchAdminsForPicker = createAsyncThunk(
  "merchant/fetchAdminsForPicker",
  async (_arg, { rejectWithValue }) => {
    const query = buildQuery({ page: 1, limit: DROPDOWN_PAGE_LIMIT * 5 });
    const response = await erpGet(`${erpUrls.admins}?${query}`);
    if (isEmptyListResponse(response)) return [];
    if (!response?.success) return rejectWithValue(response?.message);
    return response.result;
  },
);

const upsertMerchant = (state, merchant) => {
  if (!merchant) return;
  const idx = state.list.findIndex((m) => m.id === merchant.id);
  if (idx !== -1) state.list[idx] = merchant;
  if (state.current?.id === merchant.id) state.current = merchant;
};

const merchantSlice = createSlice({
  name: "merchant",
  initialState,
  reducers: {
    clearMerchantPaymentHistory: (state) => {
      state.paymentHistory = [];
    },
    clearCurrentMerchant: (state) => {
      state.current = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMerchants.pending, (state) => { state.listLoading = true; })
      .addCase(fetchMerchants.fulfilled, (state, action) => {
        state.listLoading = false;
        state.list = action.payload.result || [];
        state.total = action.payload.total_records || 0;
      })
      .addCase(fetchMerchants.rejected, (state) => {
        state.listLoading = false;
        state.list = [];
        state.total = 0;
      })
      .addCase(fetchMerchantsSummary.fulfilled, (state, action) => {
        if (action.payload) state.summary = action.payload;
      })
      .addCase(fetchMerchantById.pending, (state) => { state.loading = true; })
      .addCase(fetchMerchantById.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchMerchantById.rejected, (state) => { state.loading = false; })
      .addCase(createMerchantErp.fulfilled, (state, action) => {
        if (action.payload) state.list.unshift(action.payload);
      })
      .addCase(fetchMerchantPaymentHistory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMerchantPaymentHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentHistory = action.payload || [];
      })
      .addCase(fetchMerchantPaymentHistory.rejected, (state) => {
        state.loading = false;
        state.paymentHistory = [];
      })
      .addCase(fetchAdminsForPicker.fulfilled, (state, action) => {
        state.adminPickerOptions = action.payload || [];
      })
      .addMatcher(
        (action) =>
          [
            updateMerchantErp.fulfilled.type,
            activateMerchantErp.fulfilled.type,
            deactivateMerchantErp.fulfilled.type,
            unlockMerchantErp.fulfilled.type,
            unlockOpeningStockMerchantErp.fulfilled.type,
            linkAdminErp.fulfilled.type,
            unlinkAdminErp.fulfilled.type,
            recordMerchantPayment.fulfilled.type,
          ].includes(action.type),
        (state, action) => {
          // recordMerchantPayment resolves with a payment record, not a
          // merchant — everything else here resolves with the merchant itself.
          if (action.type === recordMerchantPayment.fulfilled.type) return;
          upsertMerchant(state, action.payload);
        },
      );
  },
});

export const { clearMerchantPaymentHistory, clearCurrentMerchant } = merchantSlice.actions;
export const showMerchants = (state) => state.merchant.list;
export const showMerchantsTotal = (state) => state.merchant.total;
export const showMerchantsListLoading = (state) => state.merchant.listLoading;
export const showMerchantsSummary = (state) => state.merchant.summary;
export const showCurrentMerchant = (state) => state.merchant.current;
export const showMerchantLoading = (state) => state.merchant.loading;
export const showMerchantPaymentHistory = (state) => state.merchant.paymentHistory;
export const showAdminPickerOptions = (state) => state.merchant.adminPickerOptions;
export default merchantSlice.reducer;
