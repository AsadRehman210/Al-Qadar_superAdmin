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
import { showToken } from "store/slices/uniqueSlice";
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

const AssetRegister = lazy(() => import("pages/Assets"));
const AddAsset = lazy(() => import("pages/Assets/AddAsset"));
const AssetDetail = lazy(() => import("pages/Assets/AssetDetail"));
const AssetCategories = lazy(() => import("pages/Assets/Categories"));
const AddAssetCategory = lazy(() => import("pages/Assets/Categories/AddCategory"));
const AssetCategoryDetail = lazy(() => import("pages/Assets/Categories/CategoryDetail"));
const AssetReports = lazy(() => import("pages/Assets/Reports"));
const ImportAssets = lazy(() => import("pages/Assets/ImportAssets"));
const AssetRequests = lazy(() => import("pages/Assets/Requests"));
const AssetAudits = lazy(() => import("pages/Assets/Audits"));

const Employees = lazy(() => import("pages/Employees"));
const AddEmployees = lazy(() => import("pages/Employees/AddEmployees"));
const EmployeeDetail = lazy(() => import("pages/Employees/EmployeeDetail"));

const Departments = lazy(() => import("pages/Departments"));
const AddDepartment = lazy(() => import("pages/Departments/AddDepartment"));
const DepartmentDetail = lazy(() => import("pages/Departments/DepartmentDetail"));

const Designations = lazy(() => import("pages/Designations"));
const AddDesignation = lazy(() => import("pages/Designations/AddDesignation"));
const DesignationDetail = lazy(() => import("pages/Designations/DesignationDetail"));

const Shifts = lazy(() => import("pages/Shifts"));

const Products = lazy(() => import("pages/Inventory/Products"));
const AddProduct = lazy(() => import("pages/Inventory/Products/AddProduct"));
const ProductDetail = lazy(() => import("pages/Inventory/Products/ProductDetail"));
const ImportProducts = lazy(() => import("pages/Inventory/Products/ImportProducts"));
const ProductCategories = lazy(() => import("pages/Inventory/Categories"));
const AddCategory = lazy(() => import("pages/Inventory/Categories/AddCategory"));
const CategoryDetail = lazy(() => import("pages/Inventory/Categories/CategoryDetail"));
const ProductVariants = lazy(() => import("pages/Inventory/Variants"));
const AddVariant = lazy(() => import("pages/Inventory/Variants/AddVariant"));
const VariantDetail = lazy(() => import("pages/Inventory/Variants/VariantDetail"));
const InventoryStock = lazy(() => import("pages/Inventory/Stock"));
const OpeningStockImport = lazy(() => import("pages/Inventory/Stock/OpeningImport"));
const Production = lazy(() => import("pages/Inventory/Production"));
const AddProductionOrder = lazy(() => import("pages/Inventory/Production/AddProductionOrder"));
const ProductionDetail = lazy(() => import("pages/Inventory/Production/ProductionDetail"));

const Warehouse = lazy(() => import("pages/Warehouse"));
const AddWarehouse = lazy(() => import("pages/Warehouse/AddWarehouse"));
const WarehouseDetail = lazy(() => import("pages/Warehouse/WarehouseDetail"));
const StockTransfer = lazy(() => import("pages/Warehouse/StockTransfer"));
const GoodsReceipt = lazy(() => import("pages/Warehouse/GoodsReceipt"));
const StockIssue = lazy(() => import("pages/Warehouse/StockIssue"));

const ChartOfAccounts = lazy(() => import("pages/Finance/ChartOfAccounts"));
const AddCOAAccount = lazy(() => import("pages/Finance/ChartOfAccounts/AddAccount"));
const FinanceLedger = lazy(() => import("pages/Finance/Ledger"));
const JournalEntries = lazy(() => import("pages/Finance/JournalEntries"));
const AddJournal = lazy(() => import("pages/Finance/JournalEntries/AddJournal"));
const FinanceReceivable = lazy(() => import("pages/Finance/Receivable"));
const FinancePayable = lazy(() => import("pages/Finance/Payable"));
const FinanceExpenses = lazy(() => import("pages/Finance/Expenses"));
const AddFinanceExpense = lazy(() => import("pages/Finance/Expenses/AddExpense"));
const FinanceIncome = lazy(() => import("pages/Finance/Income"));
const AddFinanceIncome = lazy(() => import("pages/Finance/Income/AddIncome"));
const FinanceInvoices = lazy(() => import("pages/Finance/FinanceInvoices"));
const FinancePayments = lazy(() => import("pages/Finance/Payments"));
const AddFinancePayment = lazy(() => import("pages/Finance/Payments/AddPayment"));
const BankCash = lazy(() => import("pages/Finance/BankCash"));
const AddBankAccount = lazy(() => import("pages/Finance/BankCash/AddBankAccount"));
const BankAccountDetail = lazy(() => import("pages/Finance/BankCash/BankAccountDetail"));
const AddBankEntry = lazy(() => import("pages/Finance/BankCash/AddBankEntry"));
const FinancialReports = lazy(() => import("pages/Finance/FinancialReports"));
const BankReconciliation = lazy(() => import("pages/Finance/BankReconciliation"));
const VatManagement = lazy(() => import("pages/Finance/VatManagement"));

// Dashboard routes require a live ERP session — reachable without logging
// in otherwise, since the pages would just fail their API calls silently.
const RequireAuth = () => {
  const token = useSelector(showToken);
  return token ? <Outlet /> : <Navigate to="/" replace />;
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

              <Route path="assets" element={<AssetRegister />} />
              <Route path="assets/add" element={<AddAsset />} />
              <Route path="assets/edit/:id" element={<AddAsset />} />
              <Route path="assets/detail/:id" element={<AssetDetail />} />
              <Route path="assets/reports" element={<AssetReports />} />
              <Route path="assets/import" element={<ImportAssets />} />
              <Route path="assets/requests" element={<AssetRequests />} />
              <Route path="assets/audits" element={<AssetAudits />} />
              <Route path="assets-categories" element={<AssetCategories />} />
              <Route path="assets-categories/add" element={<AddAssetCategory />} />
              <Route path="assets-categories/edit/:id" element={<AddAssetCategory />} />
              <Route path="assets-categories/detail/:id" element={<AssetCategoryDetail />} />

              <Route path="employees" element={<Employees />} />
              <Route path="employees/add" element={<AddEmployees />} />
              <Route path="employees/edit/:id" element={<AddEmployees />} />
              <Route path="employees/details/:id" element={<EmployeeDetail />} />

              <Route path="departments" element={<Departments />} />
              <Route path="departments/add" element={<AddDepartment />} />
              <Route path="departments/edit/:id" element={<AddDepartment />} />
              <Route path="departments/details/:id" element={<DepartmentDetail />} />

              <Route path="designations" element={<Designations />} />
              <Route path="designations/add" element={<AddDesignation />} />
              <Route path="designations/edit/:id" element={<AddDesignation />} />
              <Route path="designations/detail/:id" element={<DesignationDetail />} />

              <Route path="shifts" element={<Shifts />} />

              <Route path="inventory/products" element={<Products />} />
              <Route path="inventory/products/add" element={<AddProduct />} />
              <Route path="inventory/products/edit/:id" element={<AddProduct />} />
              <Route path="inventory/products/detail/:id" element={<ProductDetail />} />
              <Route path="inventory/products/import" element={<ImportProducts />} />
              <Route path="inventory/categories" element={<ProductCategories />} />
              <Route path="inventory/categories/add" element={<AddCategory />} />
              <Route path="inventory/categories/edit/:id" element={<AddCategory />} />
              <Route path="inventory/categories/detail/:id" element={<CategoryDetail />} />
              <Route path="inventory/variants" element={<ProductVariants />} />
              <Route path="inventory/variants/add" element={<AddVariant />} />
              <Route path="inventory/variants/edit/:id" element={<AddVariant />} />
              <Route path="inventory/variants/detail/:id" element={<VariantDetail />} />
              <Route path="inventory/stock" element={<InventoryStock />} />
              <Route path="inventory/stock/opening-import" element={<OpeningStockImport />} />
              <Route path="inventory/production" element={<Production />} />
              <Route path="inventory/production/add" element={<AddProductionOrder />} />
              <Route path="inventory/production/edit/:id" element={<AddProductionOrder />} />
              <Route path="inventory/production/detail/:id" element={<ProductionDetail />} />

              <Route path="warehouse" element={<Warehouse />} />
              <Route path="warehouse/add" element={<AddWarehouse />} />
              <Route path="warehouse/edit/:id" element={<AddWarehouse />} />
              <Route path="warehouse/detail/:id" element={<WarehouseDetail />} />
              <Route path="warehouse/transfers" element={<StockTransfer />} />
              <Route path="warehouse/transfers/add" element={<StockTransfer />} />
              <Route path="warehouse/grn" element={<GoodsReceipt />} />
              <Route path="warehouse/grn/add" element={<GoodsReceipt />} />
              <Route path="warehouse/issues" element={<StockIssue />} />
              <Route path="warehouse/issues/add" element={<StockIssue />} />

              <Route path="finance/coa" element={<ChartOfAccounts />} />
              <Route path="finance/coa/add" element={<AddCOAAccount />} />
              <Route path="finance/coa/edit/:id" element={<AddCOAAccount />} />
              <Route path="finance/ledger" element={<FinanceLedger />} />
              <Route path="finance/journal" element={<JournalEntries />} />
              <Route path="finance/journal/add" element={<AddJournal />} />
              <Route path="finance/journal/edit/:id" element={<AddJournal />} />
              <Route path="finance/receivable" element={<FinanceReceivable />} />
              <Route path="finance/payable" element={<FinancePayable />} />
              <Route path="finance/expenses" element={<FinanceExpenses />} />
              <Route path="finance/expenses/add" element={<AddFinanceExpense />} />
              <Route path="finance/expenses/edit/:id" element={<AddFinanceExpense />} />
              <Route path="finance/income" element={<FinanceIncome />} />
              <Route path="finance/income/add" element={<AddFinanceIncome />} />
              <Route path="finance/income/edit/:id" element={<AddFinanceIncome />} />
              <Route path="finance/invoices" element={<FinanceInvoices />} />
              <Route path="finance/payments" element={<FinancePayments />} />
              <Route path="finance/payments/add" element={<AddFinancePayment />} />
              <Route path="finance/payments/edit/:id" element={<AddFinancePayment />} />
              <Route path="finance/bank-cash/account/:accountId/entry/add" element={<AddBankEntry />} />
              <Route path="finance/bank-cash/account/:accountId/entry/edit/:entryId" element={<AddBankEntry />} />
              <Route path="finance/bank-cash/account/:accountId" element={<BankAccountDetail />} />
              <Route path="finance/bank-cash" element={<BankCash />} />
              <Route path="finance/bank-cash/add" element={<AddBankAccount />} />
              <Route path="finance/bank-cash/edit/:id" element={<AddBankAccount />} />
              <Route path="finance/reports" element={<FinancialReports />} />
              <Route path="finance/bank-reconciliation" element={<BankReconciliation />} />
              <Route path="finance/vat" element={<VatManagement />} />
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
