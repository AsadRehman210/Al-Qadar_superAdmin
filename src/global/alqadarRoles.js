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
  ...crud("attendance-device"),
  // Platform finance (Super Admin's own books)
  ...crud("finance-coa"),
  ...crud("finance-journal"),
  view_finance_ledger: "finance-ledger.view",
  view_finance_reports: "finance-reports.view",
  ...crud("finance-bank"),
  ...crud("finance-income"),
  ...crud("finance-expense"),
  ...crud("finance-year-end"),
  ...crud("finance-budget"),
  view_settings: "settings.view",
  edit_settings: "settings.edit",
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
  "/users": "user.view",
  "/attendance-machines": "attendance-device.view",
  "/roles": "role.view",
  "/finance/coa": "finance-coa.view",
  "/finance/ledger": "finance-ledger.view",
  "/finance/journal": "finance-journal.view",
  "/finance/expenses": "finance-expense.view",
  "/finance/income": "finance-income.view",
  "/finance/bank-cash": "finance-bank.view",
  "/finance/reports": "finance-reports.view",
  "/settings": "settings.view",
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
    grp("Attendance Machines", "sidebar_attendance_machines", crudRows("attendance-device", "Attendance Machine")),
  ]),
  section("Finance Management", "sidebar_finance_management", [
    grp("Chart of Accounts", "sidebar_finance_coa", crudRows("finance-coa", "Chart of Accounts")),
    grp("Journal Entries", "sidebar_finance_journal", crudRows("finance-journal", "Journal Entry")),
    grp("Ledger", "sidebar_finance_ledger", [
      [alqadar_role_ids.view_finance_ledger, "View Ledger", "view_finance_ledger"],
    ]),
    grp("Financial Reports", "sidebar_finance_reports", [
      [alqadar_role_ids.view_finance_reports, "View Financial Reports", "view_finance_reports"],
    ]),
    grp("Bank & Cash", "sidebar_finance_bank", crudRows("finance-bank", "Bank & Cash")),
    grp("Income", "sidebar_finance_income", crudRows("finance-income", "Income")),
    grp("Business Expenses", "sidebar_finance_expenses_module", crudRows("finance-expense", "Business Expense")),
    grp("Year-end Close", "sidebar_finance_year_end", crudRows("finance-year-end", "Year-end Close")),
    grp("Budgets", "budgets", crudRows("finance-budget", "Budget")),
  ]),
  section("Settings", "sidebar_settings_section", [
    grp("Settings", "sidebar_settings", [
      [alqadar_role_ids.view_settings, "View Settings", "view_settings"],
      [alqadar_role_ids.edit_settings, "Edit Settings", "edit_settings"],
    ]),
  ]),
  section("Access Control", "sidebar_access_control", [
    grp("Roles", "sidebar_roles", crudRows("role", "Role")),
    grp("Users", "sidebar_users", crudRows("user", "User")),
  ]),
];

export const flattenRoleModules = (sections = alqadar_roles) =>
  sections.flatMap((s) => s.modules || []);
