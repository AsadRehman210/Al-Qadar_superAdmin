import { erpGet, buildQuery } from "api/erpClient";
import { erpUrls } from "global/config";

/**
 * Loader factories for API-backed dropdowns (ApiSelectDropdown /
 * PaginatedSelectBox). Each returns `({ page, size, search }) => Promise<{
 * options, hasNextPage }>`: one page (50 by default) of the list endpoint,
 * filtered on the server by `search`.
 *
 * `extra` adds fixed query params (e.g. `{ status: "active" }`) and may be a
 * function so it is read at call time (e.g. the currently picked department).
 * `map` turns one API row into `{ value, label, ...extras }`; return null to
 * drop a row.
 */
export const makeLoader = (url, map, extra) => async ({ page, size, search }) => {
  const params = typeof extra === "function" ? extra() : extra;
  if (params === false) return { options: [], hasNextPage: false };
  const query = buildQuery({ page, limit: size, search, ...(params || {}) });
  const res = await erpGet(`${url}?${query}`);
  if (!res?.success) return { options: [], hasNextPage: false };
  return {
    options: (res.result || []).map(map).filter(Boolean),
    hasNextPage: page < (res.total_pages || 0),
  };
};

// -- Country / City (/geo, static reference data served by the backend) ------
// Both use the country/city *name* as the label; a country's value is its ISO
// code (what the cities endpoint needs), a city's value is its name.
const geoOption = (c) => ({ value: c.id, label: c.name });
export const loadCountries = () => makeLoader(erpUrls.countries, geoOption);
export const loadCities = (countryCode) =>
  countryCode
    ? makeLoader(`${erpUrls.countries}/${encodeURIComponent(countryCode)}/cities`, geoOption)
    : async () => ({ options: [], hasNextPage: false });
/** Saved country name -> its option ({ value: ISO code, label }), or null. */
export const findCountryByName = async (name) => {
  const needle = String(name || "").trim().toLowerCase();
  if (!needle) return null;
  const { options } = await loadCountries()({ page: 1, size: 20, search: name.trim() });
  return options.find((o) => o.label.toLowerCase() === needle) || null;
};

/** ApiSelectDropdown `selected` shape for an option built by these loaders. */
export const toSelected = (opt) => (opt ? { ...opt, id: opt.value, title: opt.label } : null);



/** `resolveOption` for ApiSelectDropdown: GET `${url}/${id}` → option. */
export const byId = (url, map) => async (id) => {
  if (!id) return null;
  const res = await erpGet(`${url}/${id}`);
  return res?.success && res.result ? map(res.result) : null;
};

// Chart of accounts: "CODE — Name". `extra` may narrow by type ("Expense",
// "Revenue,Expense"), status, rootOnly, excludeId.
export const coaOption = (a) => ({ value: a.id, label: `${a.code} — ${a.name}`, account: a });
export const loadCoaAccounts = (extra) => makeLoader(erpUrls.chartOfAccounts, coaOption, extra);
export const coaById = byId(erpUrls.chartOfAccounts, coaOption);

// Bank / cash accounts: "Name (CUR)".
export const bankAccountOption = (a) => ({
  value: a.id,
  label: a.currency ? `${a.name} (${a.currency})` : a.name,
  chartAccountId: a.chartAccountId,
  bankAccount: a,
});
export const loadBankAccounts = (extra) => makeLoader(erpUrls.bankAccounts, bankAccountOption, extra);
export const bankAccountById = byId(erpUrls.bankAccounts, bankAccountOption);
