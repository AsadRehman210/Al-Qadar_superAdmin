import { menuSections } from "global/constant";

// List page -> its Add page (only pages that have one).
const ADD_PAGES = {
  "/roles": "/roles/add",
  "/users": "/users/add",
  "/admin-management": "/admin-management/add",
  "/merchant-management": "/merchant-management/add",
  "/finance/coa": "/finance/coa/add",
  "/finance/expenses": "/finance/expenses/add",
  "/finance/income": "/finance/income/add",
  "/finance/bank-cash": "/finance/bank-cash/add"
};

const flatten = (items = []) => items.flatMap((item) => (item.children ? flatten(item.children) : [item]));

// What the empty state needs to know about the list page at `pathname`.
export const emptyPage = (pathname) => {
  const item = flatten(menuSections.flatMap((section) => section.items || [])).find((entry) => entry.href === pathname);
  if (!item) return null;
  const addPermission = String(item.role || "").split(",").find((key) => key.endsWith(".create"));
  return { nameKey: item.nameKey, addPath: addPermission ? ADD_PAGES[pathname] : undefined, addPermission };
};
