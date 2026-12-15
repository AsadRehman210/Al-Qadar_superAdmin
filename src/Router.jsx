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
