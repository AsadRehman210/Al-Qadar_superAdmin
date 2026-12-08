import { Home, Users, Store, FileBarChart, Landmark, BookOpen, ScrollText, ArrowDownCircle, ArrowUpCircle, Receipt, TrendingUp, FileText, CreditCard, Banknote, Scale, Percent, KeyRound, ShieldCheck } from "lucide-react";
import { alqadar_role_ids } from "global/alqadarRoles";

const { view_user, view_role } = alqadar_role_ids;

export const public_routes = ["/", "/forget-password"];

export const menuSections = [
  {
    title: "MAIN",
    titleKey: "sidebar_main",
    icon: Home,
    items: [
      {
        name: "Dashboard",
        nameKey: "sidebar_dashboard",
        href: "/dashboard",
        icon: Home,
      },
    ],
  },
  {
    title: "Platform",
    titleKey: "sidebar_platform",
    icon: Store,
    items: [
      {
        name: "Admins",
        nameKey: "sidebar_admins",
        href: "/admin-management",
        icon: Users,
      },
      {
        name: "Merchants",
        nameKey: "sidebar_merchants",
        href: "/merchant-management",
        icon: Store,
      },
    ],
  },
  {
    title: "Finance",
    titleKey: "sidebar_finance_section",
    icon: Landmark,
    items: [
      {
        name: "Chart of Accounts",
        nameKey: "sidebar_finance_coa",
        href: "/finance/coa",
        icon: BookOpen,
      },
      {
        name: "Ledger",
        nameKey: "sidebar_finance_ledger",
        href: "/finance/ledger",
        icon: ScrollText,
      },
      {
        name: "Journal Entries",
        nameKey: "sidebar_finance_journal",
        href: "/finance/journal",
        icon: FileText,
      },
      {
        name: "Receivable",
        nameKey: "sidebar_finance_receivable",
        href: "/finance/receivable",
        icon: ArrowDownCircle,
      },
      {
        name: "Payable",
        nameKey: "sidebar_finance_payable",
        href: "/finance/payable",
        icon: ArrowUpCircle,
      },
      {
        name: "Expenses",
        nameKey: "sidebar_finance_expenses",
        href: "/finance/expenses",
        icon: Receipt,
      },
      {
        name: "Income",
        nameKey: "sidebar_finance_income",
        href: "/finance/income",
        icon: TrendingUp,
      },
      {
        name: "Invoices",
        nameKey: "sidebar_finance_invoices",
        href: "/finance/invoices",
        icon: FileText,
      },
      {
        name: "Payments",
        nameKey: "sidebar_finance_payments",
        href: "/finance/payments",
        icon: CreditCard,
      },
      {
        name: "Bank & Cash",
        nameKey: "sidebar_finance_bank",
        href: "/finance/bank-cash",
        icon: Banknote,
      },
      {
        name: "Bank Reconciliation",
        nameKey: "sidebar_finance_reconciliation",
        href: "/finance/bank-reconciliation",
        icon: Scale,
      },
      {
        name: "VAT Management",
        nameKey: "sidebar_finance_vat",
        href: "/finance/vat",
        icon: Percent,
      },
      {
        name: "Financial Reports",
        nameKey: "sidebar_finance_reports",
        href: "/finance/reports",
        icon: FileBarChart,
      },
    ],
  },
  {
    title: "Access Control",
    titleKey: "sidebar_access_control",
    icon: KeyRound,
    items: [
      { name: "Roles", nameKey: "sidebar_roles", href: "/roles", icon: ShieldCheck, role: view_role },
      { name: "Users", nameKey: "sidebar_users", href: "/users", icon: Users, role: view_user },
    ],
  },
];

export const breadcrumbs = [
  { url: "/dashboard", title: "sidebar_dashboard" },
  { url: "/admin-management", title: "sidebar_admins" },
  { url: "/merchant-management", title: "sidebar_merchants" },
  { url: "/employees", title: "sidebar_employees" },
  { url: "/departments", title: "sidebar_departments" },
  { url: "/designations", title: "sidebar_designations" },
  { url: "/shifts", title: "sidebar_shifts" },
  { url: "/inventory/products", title: "sidebar_products" },
  { url: "/inventory/categories", title: "sidebar_product_categories" },
  { url: "/inventory/variants", title: "sidebar_product_variants" },
  { url: "/inventory/stock", title: "sidebar_product_stock" },
  { url: "/inventory/production", title: "sidebar_product_production" },
  { url: "/assets", title: "sidebar_assets" },
  { url: "/assets-categories", title: "sidebar_asset_categories" },
  { url: "/assets/reports", title: "sidebar_asset_reports" },
  { url: "/warehouse/transfers", title: "sidebar_stock_transfers" },
  { url: "/warehouse/grn", title: "sidebar_goods_receipt" },
  { url: "/warehouse/issues", title: "sidebar_stock_issues" },
  { url: "/warehouse", title: "sidebar_warehouses" },
  { url: "/finance/coa", title: "sidebar_finance_coa" },
  { url: "/finance/ledger", title: "sidebar_finance_ledger" },
  { url: "/finance/journal", title: "sidebar_finance_journal" },
  { url: "/finance/receivable", title: "sidebar_finance_receivable" },
  { url: "/finance/payable", title: "sidebar_finance_payable" },
  { url: "/finance/expenses", title: "sidebar_finance_expenses" },
  { url: "/finance/income", title: "sidebar_finance_income" },
  { url: "/finance/invoices", title: "sidebar_finance_invoices" },
  { url: "/finance/payments", title: "sidebar_finance_payments" },
  { url: "/finance/bank-cash", title: "sidebar_finance_bank" },
  { url: "/finance/bank-reconciliation", title: "sidebar_finance_reconciliation" },
  { url: "/finance/vat", title: "sidebar_finance_vat" },
  { url: "/finance/reports", title: "sidebar_finance_reports" },
  { url: "/roles", title: "sidebar_roles" },
  { url: "/roles/add", title: "add_role" },
  { url: "/roles/edit", title: "edit_role" },
  { url: "/users", title: "sidebar_users" },
  { url: "/users/add", title: "add_user" },
  { url: "/users/edit", title: "edit_user" },
  { url: "/users/detail", title: "view_user" },
];

export const rows = [
  { id: 10, title: "10" },
  { id: 20, title: "20" },
];

// Shared list-page primitives (Access Control pages) — mirrors the
// admin/merchant apps' constants of the same name.
export const tableRows = [
  { id: 10, title: "10" },
  { id: 25, title: "25" },
  { id: 50, title: "50" },
  { id: 100, title: "100" },
];

export const statusFilterOptions = [
  { id: "", title: "All Statuses" },
  { id: "Active", title: "Active" },
  { id: "Inactive", title: "Inactive" },
];

// Page size used by every paginated dropdown thunk (Admin picker, etc.) —
// same constant name/value as the admin/merchant apps' shared convention.
export const DROPDOWN_PAGE_LIMIT = 20;

// FormInput's IBAN-specific formatting path is unused (no form here registers
// an "iban" field) — kept as an empty stub so the shared component still
// imports cleanly if it's ever needed.
export const ibanLengths = {};

// Shared across pages that used to redeclare the same literal locally.
// Consolidated here so every module points at one source of truth.

// ── HR (Employees / Departments / Designations) option lists ──
// Employee lifecycle status. Kept lowercase to match the backend enum.
export const employeeStatusOptions = [
  { id: "probation", title: "Probation" },
  { id: "active", title: "Active" },
  { id: "resigned", title: "Resigned" },
  { id: "retired", title: "Retired" },
  { id: "terminated", title: "Terminated" },
  { id: "absconding", title: "Absconding" },
];

export const employeeStatusBadge = {
  probation: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  resigned: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/70",
  retired: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  terminated: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
  absconding: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
};

export const employeeStatusFilterOptions = [
  { id: "all", title: "All Status" },
  ...employeeStatusOptions,
];

export const nationalityOptions = [
  { id: "Saudi", title: "Saudi" },
  { id: "Expatriate", title: "Expatriate" },
];

export const genderOptions = [
  { id: "male", title: "Male" },
  { id: "female", title: "Female" },
];

export const bloodGroupOptions = [
  { id: "A+", title: "A+" },
  { id: "A-", title: "A−" },
  { id: "B+", title: "B+" },
  { id: "B-", title: "B−" },
  { id: "AB+", title: "AB+" },
  { id: "AB-", title: "AB−" },
  { id: "O+", title: "O+" },
  { id: "O-", title: "O−" },
];

export const maritalStatusOptions = [
  { id: "single", title: "Single" },
  { id: "married", title: "Married" },
];

export const skillProficiencyOptions = [
  { id: "beginner", title: "Beginner" },
  { id: "intermediate", title: "Intermediate" },
  { id: "advanced", title: "Advanced" },
  { id: "expert", title: "Expert" },
];

export const skillTypeOptions = [
  { id: "technical", title: "Technical" },
  { id: "soft_skill", title: "Soft Skill" },
  { id: "language", title: "Language" },
];

export const employmentTypeOptions = [
  { id: "permanent", title: "Permanent" },
  { id: "contract", title: "Contract" },
  { id: "trainee", title: "Trainee" },
];

export const departmentStatusOptions = [
  { id: "Active", title: "department:status_active" },
  { id: "Inactive", title: "department:status_inactive" },
];

export const designationLevelOptions = [
  { id: "C-Level", title: "C-Level" },
  { id: "Director", title: "Director" },
  { id: "Manager", title: "Manager" },
  { id: "Supervisor", title: "Supervisor" },
  { id: "Staff", title: "Staff" },
  { id: "Intern", title: "Intern" },
];

export const designationLevelFilterOptions = [
  { id: "", title: "All Levels" },
  ...designationLevelOptions,
];

export const designationGradeOptions = [
  { id: "G-1", title: "Grade 1" },
  { id: "G-2", title: "Grade 2" },
  { id: "G-3", title: "Grade 3" },
  { id: "G-4", title: "Grade 4" },
  { id: "G-5", title: "Grade 5" },
];

export const salaryPaymentStatusOptions = [
  { id: "pending", title: "Pending" },
  { id: "processing", title: "Processing" },
  { id: "paid", title: "Paid" },
];

// Generic Active/Inactive status pill classes — Departments/Categories/Products tables.
export const activeInactiveBadgeClass = {
  Active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  Inactive: "bg-slate-200 text-slate-600 dark:bg-slate-500/20 dark:text-slate-400",
};

// Generic Active/Inactive dropdown options (string ids) — Designations, Warehouse fake data.
export const activeInactiveOptions = [
  { id: "Active", title: "Active" },
  { id: "Inactive", title: "Inactive" },
];

// Payroll allowance / deduction field keys — Add Employee salary tab & Employee detail salary tabs.
export const salaryAllowanceKeys = [
  "hra",
  "medical_allowance",
  "transport_allowance",
  "food_allowance",
  "mobile_allowance",
  "travel_allowance",
  "other_allowances",
];

export const salaryDeductionKeys = [
  "tax",
  "provident_fund",
  "loan_deduction",
  "advance_salary",
  "insurance_deduction",
  "other_deductions",
];

// AdminManagement / MerchantManagement billing option lists (raw English values, not i18n keys).
export const billingPaymentMethodOptions = [
  { id: "Bank Transfer", title: "Bank Transfer" },
  { id: "Card", title: "Card" },
  { id: "Cash", title: "Cash" },
  { id: "Online", title: "Online" },
];

export const billingPaymentPlanOptions = [
  { id: "Monthly", title: "Monthly" },
  { id: "Yearly", title: "Yearly" },
];

// Product type pill classes — Inventory Products list & detail.
export const productTypeBadge = {
  Physical: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  Service: "bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300",
  Digital: "bg-cyan-100 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300",
};

// Active/Inactive/Suspended dropdown options — AdminManagement & MerchantManagement fake data.
export const activeInactiveSuspendedOptions = [
  { id: "Active", title: "Active" },
  { id: "Inactive", title: "Inactive" },
  { id: "Suspended", title: "Suspended" },
];

export const userRoleStatusOptions = [
  { id: "active", title: "active", pill: "bg-emerald-100 text-emerald-700" },
  { id: "inactive", title: "inactive", pill: "bg-red-100 text-red-600" },
];

export const businessCategoryOptions = [
  { id: "Retail", title: "Retail" },
  { id: "F&B", title: "Food & Beverage" },
  { id: "E-Commerce", title: "E-Commerce" },
  { id: "Healthcare", title: "Healthcare" },
  { id: "Travel", title: "Travel" },
  { id: "Education", title: "Education" },
  { id: "Real Estate", title: "Real Estate" },
  { id: "Technology", title: "Technology" },
  { id: "Other", title: "Other" },
];

export const merchantStatusFilterOptions = [
  { id: "all", title: "merchant:all_statuses" },
  { id: "active", title: "Active" },
  { id: "inactive", title: "Inactive" },
];

export const adminRoleOptions = [
  { id: "Admin", title: "Admin" },
  { id: "Super Admin", title: "Super Admin" },
];

export const adminMerchantListStatusFilterOptions = [
  { id: "all", title: "All Statuses" },
  { id: "active", title: "Active" },
  { id: "inactive", title: "Inactive" },
];

// Asset status pill classes — Asset Register table & Asset Category detail.
export const assetStatusBadge = {
  "In use": "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  "In storage": "bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  Maintenance: "bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-200",
  Disposed: "bg-slate-200 text-slate-700 dark:bg-white/15 dark:text-white/70",
};
