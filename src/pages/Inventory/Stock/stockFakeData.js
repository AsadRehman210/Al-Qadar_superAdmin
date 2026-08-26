import dayjs from "dayjs";
import { productNameById, getStockTrackedVariants } from "../variantFakeData";
import {
  getStockByVariant,
  getMinStockByVariant,
  getStockByVariantAllWarehouses,
  getPrimaryWarehouseForVariant,
  adjustWarehouseStock,
  setMinStock,
  warehouseNameById,
  DEFAULT_WAREHOUSE_ID,
} from "pages/Warehouse/warehouseFakeData";

/** Adjustment history log (Inventory-side audit trail; the actual quantities
 *  themselves live per-warehouse in warehouseFakeData — this file is a
 *  rolled-up view across every warehouse plus the generic adjustment entry point). */
let _adjustmentHistory = [
  { id: "adj-1", variantId: "v2", sku: "SKU-MSE-001-WHT", productName: "Wireless Mouse — White — Standard", type: "subtract", qty: 42, reason: "Damaged goods write-off", adjustedBy: "Warehouse Manager", date: "2025-03-10", balanceBefore: 50, balanceAfter: 8, warehouseId: "wh1" },
  { id: "adj-2", variantId: "v4", sku: "SKU-OIL-1L-GLS",  productName: "Olive Oil 1L — 1L Bottle", type: "subtract", qty: 200, reason: "Expiry disposal", adjustedBy: "Quality Manager", date: "2025-03-01", balanceBefore: 200, balanceAfter: 0, warehouseId: "wh3" },
];

const computeStatus = (quantity, minStock) => {
  if (quantity <= 0)          return "out_of_stock";
  if (quantity <= minStock)   return "low_stock";
  return "in_stock";
};

/** Rows are limited to variants of Physical products — services/digital items
 *  are never stock-tracked, so they never appear in the Stock register. */
export const getStockRows = () =>
  getStockTrackedVariants().map((v) => {
    const quantity = getStockByVariant(v.id);
    const minStock = getMinStockByVariant(v.id);
    const perWarehouse = getStockByVariantAllWarehouses(v.id).filter((s) => s.qty > 0);
    const location = perWarehouse.length
      ? perWarehouse.map((s) => `${warehouseNameById(s.warehouseId)} (${s.qty})`).join(", ")
      : "—";
    return {
      id: v.id,
      variantId: v.id,
      sku: v.sku,
      productName: productNameById(v.productId),
      variantName: v.variantName || "—",
      quantity,
      minStock,
      location,
      updatedAt: v.updatedAt,
      stockStatus: computeStatus(Number(quantity), minStock),
    };
  });

export const computeStockSummary = (rows) => {
  const list = rows || getStockRows();
  return {
    totalSkus:       list.length,
    totalUnits:      list.reduce((s, r) => s + (Number(r.quantity) || 0), 0),
    lowStockCount:   list.filter((r) => r.stockStatus === "low_stock").length,
    outOfStockCount: list.filter((r) => r.stockStatus === "out_of_stock").length,
  };
};

/**
 * Adjust stock for a variant. Delegates to the unified per-warehouse ledger
 * in warehouseFakeData — defaults to whichever warehouse currently holds the
 * most of this variant (or the main warehouse if it holds none yet).
 * @param {string} variantId
 * @param {"add"|"subtract"|"set"} type
 * @param {number} qty
 * @param {string} reason
 * @param {string} adjustedBy
 * @param {string} [warehouseId]
 */
export function adjustStock(variantId, type, qty, reason = "", adjustedBy = "Warehouse Manager", warehouseId) {
  const targetWarehouse = warehouseId || getPrimaryWarehouseForVariant(variantId) || DEFAULT_WAREHOUSE_ID;
  const before = getStockByVariant(variantId);
  adjustWarehouseStock(targetWarehouse, variantId, type, qty);
  const after = getStockByVariant(variantId);

  const v = getStockTrackedVariants().find((x) => x.id === variantId);
  _adjustmentHistory = [
    {
      id: `adj-${Date.now()}`,
      variantId,
      sku: v?.sku || variantId,
      productName: v ? productNameById(v.productId) + (v.variantName ? ` — ${v.variantName}` : "") : variantId,
      type,
      qty: Math.max(0, Number(qty) || 0),
      reason,
      adjustedBy,
      date: dayjs().format("YYYY-MM-DD"),
      balanceBefore: before,
      balanceAfter: after,
      warehouseId: targetWarehouse,
    },
    ..._adjustmentHistory,
  ];
}

export const getAdjustmentHistory = () => [..._adjustmentHistory];

/** Adjustment history scoped to a single warehouse — surfaced on that
 *  warehouse's own detail page so its activity isn't only visible from the
 *  Inventory side. */
export const getAdjustmentHistoryByWarehouse = (warehouseId) =>
  _adjustmentHistory.filter((a) => a.warehouseId === warehouseId);

export const updateReorderLevel = (variantId, minStock, warehouseId) => {
  const targetWarehouse = warehouseId || getPrimaryWarehouseForVariant(variantId) || DEFAULT_WAREHOUSE_ID;
  setMinStock(targetWarehouse, variantId, minStock);
};
