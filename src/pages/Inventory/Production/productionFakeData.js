import {
  FAKE_VARIANT_RECORDS,
  getFinishedGoodVariants,
  getRawMaterialVariants,
  productNameById,
  variantById,
  updateVariantCostWeightedAverage,
} from "../variantFakeData";
import { getProductById } from "../productFakeData";
import { adjustStock, getStockRows } from "../Stock/stockFakeData";
import dayjs from "dayjs";

export const defaultRawLine = () => ({
  id: `raw-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
  variantId: "",
  quantity: "",         // planned quantity
  actualQuantity: "",   // actual consumption (entered when completing)
});

export const DEFAULT_PRODUCTION_ORDER = {
  orderNumber: "",
  status: "Draft",
  scheduledDate: "",
  completedDate: "",
  outputVariantId: "",
  outputQuantity: "",
  notes: "",
  rawLines: [defaultRawLine()],
};

export const PRODUCTION_STATUS = [
  "Draft",
  "In progress",
  "Completed",
  "Cancelled",
];

export const variantOptionLabel = (v) => {
  if (!v) return "";
  const pn = productNameById(v.productId);
  return `${pn} — ${v.variantName || ""} (${v.sku})`;
};

/** Raw-material line display fields (name/sku/unit) are always derived live
 *  from the variant catalog — never duplicated — so Production can never
 *  drift out of sync with the Products module. */
export const rawLineDisplay = (line) => {
  const v = variantById(line.variantId);
  return {
    materialName: v ? `${productNameById(v.productId)}${v.variantName ? ` — ${v.variantName}` : ""}` : "—",
    sku: v?.sku || "—",
    unit: v ? (getProductById(v.productId)?.unit || "pcs") : "pcs",
    costPrice: v?.costPrice || 0,
  };
};

let _orders = [
  {
    id: "mo1",
    orderNumber: "MO-2025-001",
    status: "Completed",
    scheduledDate: "2025-02-10",
    completedDate: "2025-02-11",
    outputVariantId: "v1",
    outputQuantity: 100,
    notes: "Pilot run for wireless mouse assembly.",
    rawLines: [
      { id: "r1", variantId: "v5", quantity: 5,   actualQuantity: 5.2 },
      { id: "r2", variantId: "v6", quantity: 100, actualQuantity: 98  },
    ],
    costCalculation: null,
    createdAt: "2025-02-09T08:00:00.000Z",
    updatedAt: "2025-02-11T17:30:00.000Z",
  },
  {
    id: "mo2",
    orderNumber: "MO-2025-002",
    status: "In progress",
    scheduledDate: "2025-03-15",
    completedDate: "",
    outputVariantId: "v3",
    outputQuantity: 500,
    notes: "T-shirt cutting & sewing batch.",
    rawLines: [
      { id: "r3", variantId: "v7", quantity: 120, actualQuantity: null },
      { id: "r4", variantId: "v8", quantity: 10,  actualQuantity: null },
    ],
    costCalculation: null,
    createdAt: "2025-03-01T10:00:00.000Z",
    updatedAt: "2025-03-14T12:00:00.000Z",
  },
  {
    id: "mo3",
    orderNumber: "MO-2025-003",
    status: "Draft",
    scheduledDate: "2025-04-01",
    completedDate: "",
    outputVariantId: "v4",
    outputQuantity: 200,
    notes: "",
    rawLines: [
      { id: "r5", variantId: "v9", quantity: 200, actualQuantity: null },
    ],
    costCalculation: null,
    createdAt: "2025-03-20T09:00:00.000Z",
    updatedAt: "2025-03-20T09:00:00.000Z",
  },
];

export const FAKE_PRODUCTION_ORDERS = _orders;
export const getProductionOrders = () => [..._orders];
export const getProductionOrderById = (id) =>
  _orders.find((o) => o.id === id || o.id === decodeURIComponent(id)) || null;

export function updateActualConsumption(orderId, lineId, actualQty) {
  _orders = _orders.map((o) => {
    if (o.id !== orderId) return o;
    return {
      ...o,
      rawLines: o.rawLines.map((l) =>
        l.id === lineId ? { ...l, actualQuantity: parseFloat(actualQty) ?? null } : l,
      ),
      updatedAt: dayjs().toISOString(),
    };
  });
}

export function updateProductionStatus(orderId, status, completedDate = null) {
  const order = _orders.find((o) => o.id === orderId);
  const justCompleted = order && order.status !== "Completed" && status === "Completed";
  let costCalculation = order?.costCalculation || null;

  // Completing a production run: (1) consumes raw materials from stock,
  // (2) costs the finished batch from what was actually consumed, and
  // (3) adds the finished output to stock at a new weighted-average cost —
  // otherwise production, stock and product pricing would silently drift
  // out of sync with each other.
  if (justCompleted) {
    const rawFinishedVariantIds = new Set(getFinishedGoodVariants().map((v) => v.id));
    const rawMaterialIds = new Set(getRawMaterialVariants().map((v) => v.id));
    const outputQty = Number(order.outputQuantity) || 0;

    let totalRawCost = 0;
    (order.rawLines || []).forEach((line) => {
      if (!line.variantId || !rawMaterialIds.has(line.variantId)) return;
      const consumedQty = Number(line.actualQuantity ?? line.quantity) || 0;
      if (consumedQty <= 0) return;
      const variant = variantById(line.variantId);
      totalRawCost += consumedQty * (Number(variant?.costPrice) || 0);
      adjustStock(line.variantId, "subtract", consumedQty, `Production consumption: ${order.orderNumber}`, "Production");
    });

    if (order.outputVariantId && outputQty > 0 && rawFinishedVariantIds.has(order.outputVariantId)) {
      const existingQty = getStockRows().find((r) => r.variantId === order.outputVariantId)?.quantity || 0;
      const unitCostThisBatch = Math.round((totalRawCost / outputQty) * 100) / 100;
      const newAverageCost = updateVariantCostWeightedAverage(order.outputVariantId, existingQty, outputQty, unitCostThisBatch);

      adjustStock(order.outputVariantId, "add", outputQty, `Production completion: ${order.orderNumber}`, "Production");

      costCalculation = {
        totalRawCost: Math.round(totalRawCost * 100) / 100,
        outputQty,
        unitCostThisBatch,
        previousQty: existingQty,
        newAverageCost,
      };
    }
  }

  _orders = _orders.map((o) => {
    if (o.id !== orderId) return o;
    return {
      ...o,
      status,
      completedDate: completedDate || o.completedDate,
      costCalculation,
      updatedAt: dayjs().toISOString(),
    };
  });
}

export const findVariant = (variantId) =>
  FAKE_VARIANT_RECORDS.find((v) => v.id === variantId);
