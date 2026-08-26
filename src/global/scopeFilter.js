// Shared scoping rule for the Admin↔Merchant cascading filter used across every
// list page. Every fake-data record carries `adminId` (ultimate owning Admin,
// or null for a Super-Admin-direct Merchant's records) and `merchantId` (null
// if the record belongs to the Admin directly, not any specific Merchant).
export const matchesScope = (record, scope) => {
  if (!scope) return true;
  if (scope.merchantId) return record.merchantId === scope.merchantId;
  if (scope.adminId) return record.adminId === scope.adminId;
  return true;
};
