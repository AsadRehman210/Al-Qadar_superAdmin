import i18n from "i18next";
import { ErrorBoundary } from "react-error-boundary";
import ErrorPage from "components/ErrorPage";
import NotFound from "components/NotFound";
import LoaderContainer from "components/LoaderContainer";
import LayoutDashboard from "layout/LayoutDashboard";
import LayoutStatic from "layout/LayoutStatic";
import { Suspense, lazy, useEffect, useRef } from "react";
import { Routes, Route, Navigate, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setupErpInterceptors } from "api/erpClient";
import { showToken, showSessionReady } from "store/slices/uniqueSlice";
import { refreshSession } from "store/slices/authSlice";
import ToastWrapper from "./components/ToastWrapper";

const Login = lazy(() => import("pages/Auth/Login"));
const ForgetPassword = lazy(() => import("pages/Auth/ForgetPassword"));
const Dashboard = lazy(() => import("pages/Dashboard"));
const Roles = lazy(() => import("pages/Roles"));
const AddRole = lazy(() => import("pages/Roles/AddRole"));
const AccessUsers = lazy(() => import("pages/Users"));
const AddAccessUser = lazy(() => import("pages/Users/AddUser"));
const AccessUserDetail = lazy(() => import("pages/Users/UserDetail"));

const AdminManagement = lazy(() => import("pages/AdminManagement"));
const AddAdmin = lazy(() => import("pages/AdminManagement/AddAdmin"));
const AdminDetail = lazy(() => import("pages/AdminManagement/AdminDetail"));

const MerchantManagement = lazy(() => import("pages/MerchantManagement"));
const AddMerchant = lazy(() => import("pages/MerchantManagement/AddMerchant"));
const MerchantDetail = lazy(() => import("pages/MerchantManagement/MerchantDetail"));

const ChartOfAccounts = lazy(() => import("pages/Finance/ChartOfAccounts"));
const AddCOAAccount = lazy(() => import("pages/Finance/ChartOfAccounts/AddAccount"));
const FinanceLedger = lazy(() => import("pages/Finance/Ledger"));
const JournalEntries = lazy(() => import("pages/Finance/JournalEntries"));
const FinanceExpenses = lazy(() => import("pages/Finance/Expenses"));
const AddFinanceExpense = lazy(() => import("pages/Finance/Expenses/AddExpense"));
const FinanceIncome = lazy(() => import("pages/Finance/Income"));
const AddFinanceIncome = lazy(() => import("pages/Finance/Income/AddIncome"));
const BankCash = lazy(() => import("pages/Finance/BankCash"));
const AddBankAccount = lazy(() => import("pages/Finance/BankCash/AddBankAccount"));
const BankAccountDetail = lazy(() => import("pages/Finance/BankCash/BankAccountDetail"));
const AddBankEntry = lazy(() => import("pages/Finance/BankCash/AddBankEntry"));
const FinancialReports = lazy(() => import("pages/Finance/FinancialReports"));
const Settings = lazy(() => import("pages/Settings"));
const AttendanceMachines = lazy(() => import("pages/AttendanceMachines"));

// Dashboard routes require a live ERP session — reachable without logging
// in otherwise, since the pages would just fail their API calls silently.
const RequireAuth = () => {
  const token = useSelector(showToken);
  const sessionReady = useSelector(showSessionReady);
  if (!token) return <Navigate to="/" replace />;
  // Profile and permissions are not stored in the browser: wait for them
  // (login or /auth/me) before drawing any signed-in page.
  return sessionReady ? <Outlet /> : <LoaderContainer />;
};

function Router() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const token = useSelector(showToken);
  const sessionRefreshed = useRef(false);

  useEffect(() => {
    // restore the chosen language after a reload
    const lng = localStorage.getItem("lng");
    if (lng === "ar" || lng === "ur") i18n.changeLanguage(lng);
  }, []);

  useEffect(() => {
    setupErpInterceptors(navigate);
    if (!token) {
      sessionRefreshed.current = false;
      return;
    }
    if (sessionRefreshed.current) return;
    sessionRefreshed.current = true;
    dispatch(refreshSession());
  }, [navigate, dispatch, token]);

  return (
    <>
      <ErrorBoundary FallbackComponent={ErrorPage}>
        <ToastWrapper />
        <Suspense fallback={<LoaderContainer />}>
          <Routes>
            <Route element={<LayoutStatic />}>
              <Route path="/" element={<Login />} />
              <Route path="/forget-password" element={<ForgetPassword />} />
            </Route>

            <Route element={<RequireAuth />}>
            <Route element={<LayoutDashboard />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="roles" element={<Roles />} />
              <Route path="roles/add" element={<AddRole />} />
              <Route path="roles/edit/:id" element={<AddRole />} />
              <Route path="users" element={<AccessUsers />} />
              <Route path="users/add" element={<AddAccessUser />} />
              <Route path="users/edit/:id" element={<AddAccessUser />} />
              <Route path="users/detail/:id" element={<AccessUserDetail />} />

              <Route path="admin-management" element={<AdminManagement />} />
              <Route path="admin-management/add" element={<AddAdmin />} />
              <Route path="admin-management/edit/:id" element={<AddAdmin />} />
              <Route path="admin-management/detail/:id" element={<AdminDetail />} />

              <Route path="merchant-management" element={<MerchantManagement />} />
              <Route path="merchant-management/add" element={<AddMerchant />} />
              <Route path="merchant-management/edit/:id" element={<AddMerchant />} />
              <Route path="merchant-management/detail/:id" element={<MerchantDetail />} />

              {/* Platform finance — the Super Admin's own books */}
              <Route path="finance/coa" element={<ChartOfAccounts />} />
              <Route path="finance/coa/add" element={<AddCOAAccount />} />
              <Route path="finance/coa/edit/:id" element={<AddCOAAccount />} />
              <Route path="finance/ledger" element={<FinanceLedger />} />
              <Route path="finance/journal" element={<JournalEntries />} />
              <Route path="finance/expenses" element={<FinanceExpenses />} />
              <Route path="finance/expenses/add" element={<AddFinanceExpense />} />
              <Route path="finance/expenses/edit/:id" element={<AddFinanceExpense />} />
              <Route path="finance/income" element={<FinanceIncome />} />
              <Route path="finance/income/add" element={<AddFinanceIncome />} />
              <Route path="finance/income/edit/:id" element={<AddFinanceIncome />} />
              <Route path="finance/bank-cash/account/:accountId/entry/add" element={<AddBankEntry />} />
              <Route path="finance/bank-cash/account/:accountId/entry/edit/:entryId" element={<AddBankEntry />} />
              <Route path="finance/bank-cash/account/:accountId" element={<BankAccountDetail />} />
              <Route path="finance/bank-cash" element={<BankCash />} />
              <Route path="finance/bank-cash/add" element={<AddBankAccount />} />
              <Route path="finance/bank-cash/edit/:id" element={<AddBankAccount />} />
              <Route path="finance/reports" element={<FinancialReports />} />
              <Route path="attendance-machines" element={<AttendanceMachines />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            </Route>

            <Route path="/404" element={<NotFound />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </>
  );
}

export default Router;
