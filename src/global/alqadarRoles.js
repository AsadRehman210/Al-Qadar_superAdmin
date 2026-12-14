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
  section("Access Control", "sidebar_access_control", [
    grp("Roles", "sidebar_roles", crudRows("role", "Role")),
    grp("Users", "sidebar_users", crudRows("user", "User")),
  ]),
];

export const flattenRoleModules = (sections = alqadar_roles) =>
  sections.flatMap((s) => s.modules || []);
