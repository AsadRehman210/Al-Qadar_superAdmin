export const STORE_KEY = import.meta.env.VITE_APP_STORE_KEY;
export const APP_NAME = import.meta.env.VITE_APP_NAME || "Al-Qadar Super Admin";

// The real ERP backend (D:/start/backend). Mounted at /api in app.ts.
export const ERP_BASE_URL = `${import.meta.env.VITE_ERP_BASE_URL}/api`;

// Endpoint map for the ERP backend.
export const erpUrls = {
  login: "/auth/login",
  me: "/auth/me",
  logout: "/auth/logout",
  forgotPassword: "/auth/forgot-password",
  verifyOtp: "/auth/verify-otp",
  resetPassword: "/auth/reset-password",
  admins: "/admin",
  merchants: "/merchant",
  countries: "/geo/countries",
  currencies: "/geo/currencies",
  users: "/user",
  roles: "/role",
  activeRoles: "/role/active",
  platformDashboard: "/platform/dashboard",
  chartOfAccounts: "/finance/chart-of-account",
  journalEntries: "/finance/journal",
  ledger: "/finance/ledger",
  financeReports: "/finance/reports",
  tenantSettings: "/tenant-settings",
  bankAccounts: "/finance/bank-account",
  incomeEntries: "/finance/income-entry",
  businessExpenses: "/finance/business-expense",
  yearEndClose: "/finance/year-end-close",
  budgets: "/finance/budget",
};

// Global status codes — kept for parity with the main Al-Qadar frontend's
// conventions once this portal talks to a real backend.
export const SUCCESS = 200;
export const FAILED = 400;
export const UNAUTHORIZED = 401;
export const NO_ACCESS = 403;
export const NOT_EXIST = 404;
export const EXCEPTION = 500;

export const SESSION_ERROR =
  "Your session has expired. Please log in again to continue.";
