import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { erpUrls } from "global/config";
import { erpGet, erpPost } from "api/erpClient";
import { addToken, addUserData, clearUserData, addUserRoles } from "./uniqueSlice";

// Real ERP login (D:/start/backend). `portal: "super_admin"` rejects
// credentials for any other role (backend's MSG_PORTAL_MISMATCH), so an
// Admin/Merchant account can't log into this portal and vice versa.
export const loginErp = createAsyncThunk(
  "auth/loginErp",
  async ({ email, password }, { dispatch, rejectWithValue }) => {
    const response = await erpPost(erpUrls.login, { email, password, portal: "super_admin" });
    if (!response?.success) {
      return rejectWithValue(response?.message || "Login failed");
    }
    dispatch(addToken(response.result.token));
    dispatch(addUserData(response.result.account));
    dispatch(addUserRoles(response.result.account?.permissions || []));
    return response.result;
  },
);

// Real ERP logout (D:/start/backend) — the backend session is a stateless
// JWT with no server-side blacklist, so this call has no real side effect
// there beyond confirming the token is still valid; the actual sign-out is
// clearing the token/userData locally, done unconditionally by the caller
// regardless of whether this API call itself succeeds or fails.
export const refreshSession = createAsyncThunk(
  "auth/refreshSession",
  async (_arg, { dispatch, rejectWithValue }) => {
    const response = await erpGet(erpUrls.me);
    if (!response?.success) {
      return rejectWithValue(response?.message || "Session refresh failed");
    }
    const account = response.result?.account;
    if (!account) {
      return rejectWithValue(response?.message || "Session refresh failed");
    }
    dispatch(addUserData(account));
    dispatch(addUserRoles(account.permissions || []));
    return account;
  },
);

export const logoutErp = createAsyncThunk(
  "auth/logoutErp",
  async (_arg, { dispatch, rejectWithValue }) => {
    const response = await erpPost(erpUrls.logout, {});
    dispatch(clearUserData());
    dispatch(addToken(""));
    if (!response?.success) {
      return rejectWithValue(response?.message || "Logout failed");
    }
    return response;
  },
);

// Real ERP forgot-password OTP request — always resolves success (even for
// an unknown email, the backend deliberately doesn't reveal that) unless
// the account is locked, in which case the backend rejects it outright.
export const requestPasswordResetOtpErp = createAsyncThunk(
  "auth/requestPasswordResetOtpErp",
  async (email, { rejectWithValue }) => {
    const response = await erpPost(erpUrls.forgotPassword, { email });
    if (!response?.success) {
      return rejectWithValue(response?.message || "Failed to send OTP");
    }
    return response;
  },
);

export const verifyOtpErp = createAsyncThunk(
  "auth/verifyOtpErp",
  async ({ email, otp }, { rejectWithValue }) => {
    const response = await erpPost(erpUrls.verifyOtp, { email, otp });
    if (!response?.success) {
      return rejectWithValue(response?.message || "Invalid or expired code");
    }
    return response;
  },
);

export const resetPasswordWithOtpErp = createAsyncThunk(
  "auth/resetPasswordWithOtpErp",
  async ({ email, otp, password }, { rejectWithValue }) => {
    const response = await erpPost(erpUrls.resetPassword, { email, otp, password });
    if (!response?.success) {
      return rejectWithValue(response?.message || "Failed to reset password");
    }
    return response;
  },
);

const initialState = {
  status: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setStatus: (state, action) => {
      state.status = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginErp.pending, (state) => {
        state.status = true;
      })
      .addCase(loginErp.fulfilled, (state) => {
        state.status = false;
      })
      .addCase(loginErp.rejected, (state) => {
        state.status = false;
      })
      .addCase(logoutErp.pending, (state) => {
        state.status = true;
      })
      .addCase(logoutErp.fulfilled, (state) => {
        state.status = false;
      })
      .addCase(logoutErp.rejected, (state) => {
        state.status = false;
      });
  },
});

export const { setStatus } = authSlice.actions;
export const showStatus = (state) => state.auth.status;

export default authSlice.reducer;
