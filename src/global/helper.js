import { store } from "store";
import { clearLoginData } from "store/slices/uniqueSlice";
import i18n from "i18next";

// Function to check for user roles — this portal has a single role
// (Super Admin), so any authenticated session passes every check. Kept as
// a real function (rather than inlining `true` everywhere) so granular
// per-module permissions can be layered in later without touching callers.
export const checkRoleAuth = () => {
  const state = store.getState();
  const userData = state.unique.userData;
  return Boolean(userData?.is_super_admin);
};

export const logOut = (navigate, isExpire = true) => {
  store.dispatch(clearLoginData({ navigate, isExpire }));
};

// debounce function for delay api call
// No backend yet in this portal, so there's no API host to prefix relative
// paths with — pass the value through as-is (still guards against blank/undefined).
export const formatImageUrl = (url) => {
  if (!url || typeof url !== "string" || url.trim() === "" || url === "undefined") {
    return null;
  }
  return url;
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const formatPrice = (price) => {
  if (price == null || price === undefined) return 0;
  const filPrice = typeof price === "string" ? parseFloat(price) : Number(price);
  return filPrice.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const toTranslationKey = (value) =>
  String(value ?? "")
    .replace(/\s+/g, "_")
    .toLowerCase();

export function isEmpty(str) {
  return str === "";
}

export const formatCnic = (value) => {
  const cleaned = value.replace(/\D/g, "");
  if (cleaned.length <= 5) return cleaned;
  if (cleaned.length <= 12) return cleaned.slice(0, 5) + "-" + cleaned.slice(5);
  return cleaned.slice(0, 5) + "-" + cleaned.slice(5, 12) + "-" + cleaned.slice(12, 13);
};
