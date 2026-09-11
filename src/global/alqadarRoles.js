// ─────────────────────────────────────────────────────────────────────────────
// ERP permission catalog (super admin portal). Keys are the exact strings the
// backend's source/utility/helper/constants/permissions.ts enforces.
// The Super Admin Account owner bypasses every check; a sub-user holds exactly
// the strings their assigned Role grants.
// ─────────────────────────────────────────────────────────────────────────────

const key = (base) => base.replace(/[.-]/g, "_");
const crud = (base) => ({
  [`view_${key(base)}`]: `${base}.view`,
  [`add_${key(base)}`]: `${base}.create`,
  [`edit_${key(base)}`]: `${base}.edit`,
  [`delete_${key(base)}`]: `${base}.delete`,
});

export const alqadar_role_ids = {
  ...crud("user"),
  ...crud("role"),
  view_dashboard: "dashboard.view",
  ...crud("admin-management"),
  ...crud("merchant-management"),
  ...crud("employee"),
  ...crud("department"),
  ...crud("designation"),
  ...crud("asset"),
  ...crud("asset-category"),
  ...crud("asset-request"),
  ...crud("asset-audit"),
  ...crud("asset-purchase"),
  ...crud("inventory-product"),
  ...crud("inventory-category"),
  ...crud("inventory-variant"),
  ...crud("inventory-production"),
  ...crud("warehouse"),
  ...crud("warehouse-stock"),
  ...crud("warehouse-transfer"),
  ...crud("warehouse-issue"),
  ...crud("finance-coa"),
  ...crud("finance-journal"),
  view_finance_ledger: "finance-ledger.view",
  view_finance_reports: "finance-reports.view",
  ...crud("finance-bank"),
  ...crud("finance-payable"),
  ...crud("finance-receivable"),
  ...crud("finance-payment"),
  ...crud("finance-income"),
  ...crud("finance-expense"),
  ...crud("finance-vat"),
  ...crud("finance-reconciliation"),
};

export const LEGACY_WILDCARD_PERMISSIONS = new Set([
  "sales-customer.view",
  "sales-customer.create",
  "sales-customer.edit",
  "sales-customer.delete",
]);

const HREF_VIEW_PERMISSION = {
  "/dashboard": "dashboard.view",
  "/admin-management": "admin-management.view",
  "/merchant-management": "merchant-management.view",
  "/employees": "employee.view",
  "/departments": "department.view",
  "/designations": "designation.view",
  "/shifts": "designation.view",
  "/assets": "asset.view",
  "/assets-categories": "asset-category.view",
  "/assets/requests": "asset-request.view",
  "/assets/audits": "asset-audit.view",
  "/assets/reports": "asset.view",
  "/assets/purchases": "asset-purchase.view",
  "/inventory/products": "inventory-product.view",
  "/inventory/categories": "inventory-category.view",
  "/inventory/variants": "inventory-variant.view",
  "/inventory/production": "inventory-production.view",
  "/inventory/stock": "warehouse-stock.view",
  "/warehouse": "warehouse.view",
  "/warehouse/transfers": "warehouse-transfer.view",
  "/warehouse/issues": "warehouse-issue.view",
  "/warehouse/grn": "warehouse.view",
  "/finance/coa": "finance-coa.view",
  "/finance/journal": "finance-journal.view",
  "/finance/ledger": "finance-ledger.view",
  "/finance/reports": "finance-reports.view",
  "/finance/bank-cash": "finance-bank.view",
  "/finance/bank-reconciliation": "finance-reconciliation.view",
  "/finance/payable": "finance-payable.view",
  "/finance/receivable": "finance-receivable.view",
  "/finance/invoices": "finance-receivable.view",
  "/finance/payments": "finance-payment.view",
  "/finance/income": "finance-income.view",
  "/finance/expenses": "finance-expense.view",
  "/finance/vat": "finance-vat.view",
  "/users": "user.view",
  "/roles": "role.view",
};

export const hrefViewPermission = (href) => HREF_VIEW_PERMISSION[href] || null;

const grp = (title, title_key, subs) => ({
  title,
  title_key,
  sub_modules: subs.map(([id, t, tk]) => ({ id, title: t, title_key: tk })),
});
const section = (title, title_key, modules) => ({ title, title_key, modules });
const crudRows = (base, label) => {
  const k = key(base);
  return [
    [alqadar_role_ids[`view_${k}`], `View ${label}`, `view_${k}`],
    [alqadar_role_ids[`add_${k}`], `Add ${label}`, `add_${k}`],
    [alqadar_role_ids[`edit_${k}`], `Edit ${label}`, `edit_${k}`],
    [alqadar_role_ids[`delete_${k}`], `Delete ${label}`, `delete_${k}`],
  ];
};

export const alqadar_roles = [
  section("MAIN", "sidebar_main", [
    grp("Dashboard", "dashboard", [[alqadar_role_ids.view_dashboard, "View Dashboard", "view_dashboard"]]),
  ]),
  section("Platform", "sidebar_platform", [
    grp("Admins", "sidebar_admins", crudRows("admin-management", "Admin")),
    grp("Merchants", "sidebar_merchants", crudRows("merchant-management", "Merchant")),
  ]),
  section("Employees", "sidebar_employees_section", [
    grp("Employees", "sidebar_employees", crudRows("employee", "Employee")),
    grp("Departments", "sidebar_departments", crudRows("department", "Department")),
    grp("Designations", "sidebar_designations", crudRows("designation", "Designation")),
  ]),
  section("Assets", "sidebar_assets_section", [
    grp("Assets", "sidebar_assets", crudRows("asset", "Asset")),
    grp("Asset Categories", "sidebar_asset_categories", crudRows("asset-category", "Asset Category")),
    grp("Asset Requests", "sidebar_asset_requests", crudRows("asset-request", "Asset Request")),
    grp("Asset Audits", "sidebar_asset_audits", crudRows("asset-audit", "Asset Audit")),
    grp("Asset Purchases", "sidebar_asset_purchases", crudRows("asset-purchase", "Asset Purchase")),
  ]),
  section("Products", "sidebar_products_section", [
    grp("Products", "sidebar_products", crudRows("inventory-product", "Product")),
    grp("Categories", "sidebar_product_categories", crudRows("inventory-category", "Category")),
    grp("Variants", "sidebar_product_variants", crudRows("inventory-variant", "Variant")),
    grp("Production", "sidebar_product_production", crudRows("inventory-production", "Production")),
  ]),
  section("Warehouse", "sidebar_warehouse_section", [
    grp("Warehouses", "sidebar_warehouses", crudRows("warehouse", "Warehouse")),
    grp("Warehouse Stock", "sidebar_product_stock", crudRows("warehouse-stock", "Stock")),
    grp("Stock Transfers", "sidebar_stock_transfers", crudRows("warehouse-transfer", "Stock Transfer")),
    grp("Stock Issues", "sidebar_stock_issues", crudRows("warehouse-issue", "Stock Issue")),
  ]),
  section("Finance", "sidebar_finance_section", [
    grp("Chart of Accounts", "sidebar_finance_coa", crudRows("finance-coa", "Chart of Accounts")),
    grp("Journal Entries", "sidebar_finance_journal", crudRows("finance-journal", "Journal Entry")),
    grp("Ledger", "sidebar_finance_ledger", [
      [alqadar_role_ids.view_finance_ledger, "View Ledger", "view_finance_ledger"],
    ]),
    grp("Financial Reports", "sidebar_finance_reports", [
      [alqadar_role_ids.view_finance_reports, "View Financial Reports", "view_finance_reports"],
    ]),
    grp("Bank & Cash", "sidebar_finance_bank", crudRows("finance-bank", "Bank & Cash")),
    grp("Accounts Payable", "sidebar_finance_payable", crudRows("finance-payable", "Accounts Payable")),
    grp("Accounts Receivable", "sidebar_finance_receivable", crudRows("finance-receivable", "Accounts Receivable")),
    grp("Payments", "sidebar_finance_payments", crudRows("finance-payment", "Payment")),
    grp("Income", "sidebar_finance_income", crudRows("finance-income", "Income")),
    grp("Business Expenses", "sidebar_finance_expenses", crudRows("finance-expense", "Business Expense")),
    grp("VAT", "sidebar_finance_vat", crudRows("finance-vat", "VAT")),
    grp("Reconciliation", "sidebar_finance_reconciliation", crudRows("finance-reconciliation", "Reconciliation")),
  ]),
  section("Access Control", "sidebar_access_control", [
    grp("Roles", "sidebar_roles", crudRows("role", "Role")),
    grp("Users", "sidebar_users", crudRows("user", "User")),
  ]),
];

export const flattenRoleModules = (sections = alqadar_roles) =>
  sections.flatMap((s) => s.modules || []);
