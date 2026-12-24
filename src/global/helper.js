import { store } from "store";
import { clearLoginData } from "store/slices/uniqueSlice";
import { LEGACY_WILDCARD_PERMISSIONS, hrefViewPermission } from "global/alqadarRoles";
import i18n from "i18next";
import moment from "moment";

// Permission check. The Super Admin Account owner (is_default_user /
// is_super_admin) always passes. A sub-user is gated by the permission keys
// their Role grants (login response `account.permissions`, mirrored into
// `state.unique.userRoles`). A call with no key is a bare "authenticated
// session?" guard used by older pages — it passes for any logged-in user;
// the sidebar (keyed) and the backend (per-module) do the real enforcement.
export const checkRoleAuth = (role) => {
  const state = store.getState();
  const userData = state.unique.userData;
  const userRoles = state.unique.userRoles || [];

  if (userData?.is_default_user || userData?.is_super_admin) return true;
  if (!role) return Boolean(userData && Object.keys(userData).length);

  const roles = role?.includes?.(",") ? role.split(",") : [role];
  if (roles.every((r) => LEGACY_WILDCARD_PERMISSIONS.has(r))) return true;
  return roles.some((r) => userRoles.includes(r));
};

export { hrefViewPermission };

export const logOut = (navigate, isExpire = true) => {
  store.dispatch(clearLoginData({ navigate, isExpire }));
};

export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
export const LOGO_MAX_MB = 2;

export const accountPayloadWithLogo = (fields, logoFile) => {
  if (!(typeof File !== "undefined" && logoFile instanceof File)) return fields;
  const fd = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined) return;
    fd.append(key, value === null ? "" : String(value));
  });
  fd.append("logo", logoFile);
  return fd;
};

// debounce function for delay api call
// No backend yet in this portal, so there's no API host to prefix relative
// paths with — pass the value through as-is (still guards against blank/undefined).
export const formatImageUrl = (url) => {
  if (!url || typeof url !== "string" || url.trim() === "" || url === "undefined") {
    return null;
  }
  if (/^https?:\/\//i.test(url) || url.startsWith("blob:") || url.startsWith("data:")) {
    return url;
  }
  const cleanedUrl = url.replace(/^\/+/, "");
  if (!cleanedUrl) return null;
  const erpOrigin = (import.meta.env.VITE_ERP_BASE_URL || "").replace(/\/+$/, "");
  if (erpOrigin) return `${erpOrigin}/${cleanedUrl}`;
  return `/${cleanedUrl}`;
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

// ── Finance formatting ──────────────────────────────────────────────────────
export const DISPLAY_DATE_FORMAT = "DD/MM/YYYY";

export const formatAmount = (value, fractionDigits = 2) =>
  (parseFloat(value) || 0).toLocaleString("en-US", {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });

export const formatSignedAmount = (value, fractionDigits = 2) => {
  const v = parseFloat(value) || 0;
  // The left-to-right mark keeps the minus in front of the number in Urdu and Arabic.
  return `${v >= 0 ? "" : "\u200E-"}${Math.abs(v).toLocaleString(undefined, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}`;
};

/** Flatten CoA into parent-first order with `depth` for indentation. */
export const buildCoaTree = (accounts = []) => {
  const childrenOf = (parentId) => accounts.filter((a) => a.parentId === parentId);
  const flatten = (nodes, depth = 0) => {
    const result = [];
    for (const node of nodes) {
      result.push({ ...node, depth });
      result.push(...flatten(childrenOf(node.id), depth + 1));
    }
    return result;
  };
  return flatten(accounts.filter((a) => !a.parentId));
};

export const formatDisplayDate = (value, fallback = "—") => {
  if (!value) return fallback;
  const s = typeof value === "string" ? value : null;
  if (s && /^\d{4}-\d{2}-\d{2}(T00:00:00(\.000)?Z)?$/.test(s)) {
    return `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}`;
  }
  const m = moment(value);
  return m.isValid() ? m.format(DISPLAY_DATE_FORMAT) : fallback;
};

