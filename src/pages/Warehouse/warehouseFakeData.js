import dayjs from "dayjs";
import { variantById, productNameById } from "pages/Inventory/variantFakeData";

// ── Warehouses ────────────────────────────────────────────────────────────────
let _warehouses = [
  { id: "wh1", code: "WH-001", name: "Main Warehouse",     location: "Riyadh — Industrial Zone, Block 5", manager: "Ahmed Al-Rashidi", capacity: 5000, unit: "sqm", status: "Active",   description: "Primary storage for all finished goods.", adminId: "adm-1", merchantId: null },
  { id: "wh2", code: "WH-002", name: "North Branch Store", location: "Riyadh — North Ring Road",           manager: "Sara Khan",        capacity: 2000, unit: "sqm", status: "Active",   description: "Retail and fast-moving goods.", adminId: "adm-2", merchantId: "mer-2" },
  { id: "wh3", code: "WH-003", name: "Raw Materials Store",location: "Jeddah — Madain Industrial Area",    manager: "Omar Al-Farouq",   capacity: 3500, unit: "sqm", status: "Active",   description: "Raw materials and semi-finished items.", adminId: "adm-3", merchantId: null },
  { id: "wh4", code: "WH-004", name: "Cold Storage",       location: "Dammam — Port District",             manager: "Nadia Hussain",    capacity: 800,  unit: "sqm", status: "Active",   description: "Temperature-controlled storage.", adminId: "adm-4", merchantId: "mer-4" },
  { id: "wh5", code: "WH-005", name: "Returns Depot",      location: "Riyadh — South Ring Road",           manager: "Fatima Malik",     capacity: 1200, unit: "sqm", status: "Inactive", description: "Returns and damaged goods.", adminId: "adm-5", merchantId: null },
];

export const DEFAULT_WAREHOUSE_ID = "wh1";

export const getWarehouses    = () => [..._warehouses];
export const getWarehouseById = (id) => _warehouses.find((w) => w.id === id) || null;
export const warehouseNameById = (id) => _warehouses.find((w) => w.id === id)?.name || "—";

/**
 * Admin/Merchant scope for a warehouse-owned record, derived live from the
 * warehouse it references — never duplicated onto transfers/GRNs/issues
 * themselves, so they can never drift out of sync if a warehouse's owner
 * changes. For transfers (which reference two warehouses), pass the
 * *from*-warehouse id: the outbound side is the initiating tenant.
 */
export const scopeOfWarehouse = (warehouseId) => {
  const w = getWarehouseById(warehouseId);
  return { adminId: w?.adminId ?? null, merchantId: w?.merchantId ?? null };
};

export function createWarehouse(data) {
  const entry = { ...data, id: `wh-${Date.now()}`, createdAt: dayjs().toISOString() };
  _warehouses = [..._warehouses, entry];
  return entry;
}
export function updateWarehouse(id, data) {
  _warehouses = _warehouses.map((w) => w.id === id ? { ...w, ...data } : w);
}
export function deleteWarehouse(id) {
  _warehouses = _warehouses.filter((w) => w.id !== id);
}

/** True if this warehouse still holds any physical stock — used to block deletion. */
export const hasWarehouseStock = (warehouseId) =>
  _warehouseStock.some((s) => s.warehouseId === warehouseId && Number(s.qty) > 0);

// ── Warehouse Stock — single source of truth for physical stock quantities ────
// Keyed by { warehouseId, variantId }. Display fields (productName/sku/unit) are
// always derived live from the variant/product catalog — never duplicated here —
// so GRN/Transfer/Stock can never drift out of sync with the product catalog.
let _warehouseStock = [
  { id: "ws1", warehouseId: "wh1", variantId: "v1", qty: 80,  minQty: 20 },
  { id: "ws2", warehouseId: "wh1", variantId: "v2", qty: 40,  minQty: 20 },
  { id: "ws3", warehouseId: "wh1", variantId: "v3", qty: 120, minQty: 50 },
  { id: "ws4", warehouseId: "wh1", variantId: "v4", qty: 0,   minQty: 30 },
  { id: "ws5", warehouseId: "wh2", variantId: "v1", qty: 25,  minQty: 10 },
  { id: "ws6", warehouseId: "wh2", variantId: "v3", qty: 60,  minQty: 30 },
  { id: "ws7", warehouseId: "wh3", variantId: "v4", qty: 340, minQty: 50 },
  { id: "ws8", warehouseId: "wh4", variantId: "v4", qty: 75,  minQty: 30 },
  // Raw materials — held in the Raw Materials Store, consumed by Production.
  { id: "ws9",  warehouseId: "wh3", variantId: "v5", qty: 495,  minQty: 50 },
  { id: "ws10", warehouseId: "wh3", variantId: "v6", qty: 900,  minQty: 200 },
  { id: "ws11", warehouseId: "wh3", variantId: "v7", qty: 800,  minQty: 100 },
  { id: "ws12", warehouseId: "wh3", variantId: "v8", qty: 2000, minQty: 100 },
  { id: "ws13", warehouseId: "wh3", variantId: "v9", qty: 600,  minQty: 100 },
];

const decorate = (entry) => {
  const v = variantById(entry.variantId);
  return {
    ...entry,
    productName: v ? productNameById(v.productId) : "—",
    variantName: v?.variantName || "—",
    sku: v?.sku || "—",
    unit: "pcs",
  };
};

export const getWarehouseStock     = (warehouseId) => _warehouseStock.filter((s) => s.warehouseId === warehouseId).map(decorate);
export const getAllWarehouseStock  = ()             => _warehouseStock.map(decorate);
export const getStockByVariantAllWarehouses = (variantId) => _warehouseStock.filter((s) => s.variantId === variantId).map(decorate);

/** Total physical quantity for a variant, summed across every warehouse. */
export const getStockByVariant = (variantId) =>
  _warehouseStock.filter((s) => s.variantId === variantId).reduce((sum, s) => sum + (Number(s.qty) || 0), 0);

/** Highest configured reorder threshold across warehouses holding this variant. */
export const getMinStockByVariant = (variantId) => {
  const entries = _warehouseStock.filter((s) => s.variantId === variantId);
  if (!entries.length) return 0;
  return Math.max(...entries.map((s) => Number(s.minQty) || 0));
};

/** The warehouse currently holding the most of this variant (used as the adjustment default). */
export const getPrimaryWarehouseForVariant = (variantId) => {
  const entries = _warehouseStock.filter((s) => s.variantId === variantId);
  if (!entries.length) return DEFAULT_WAREHOUSE_ID;
  return entries.reduce((best, s) => (s.qty > best.qty ? s : best), entries[0]).warehouseId;
};

/**
 * Add/subtract/set stock for a variant in a specific warehouse. Creates the
 * warehouse/variant bucket on first use.
 */
export function adjustWarehouseStock(warehouseId, variantId, type, qty) {
  const amount = Math.max(0, Number(qty) || 0);
  const existing = _warehouseStock.find((s) => s.warehouseId === warehouseId && s.variantId === variantId);

  if (!existing) {
    const created = { id: `ws-${Date.now()}`, warehouseId, variantId, qty: type === "subtract" ? 0 : amount, minQty: 0 };
    _warehouseStock = [..._warehouseStock, created];
    return created.qty;
  }

  let after;
  if (type === "add") after = existing.qty + amount;
  else if (type === "subtract") after = Math.max(0, existing.qty - amount);
  else after = amount; // "set"

  _warehouseStock = _warehouseStock.map((s) => (s === existing ? { ...s, qty: after } : s));
  return after;
}

export const setMinStock = (warehouseId, variantId, minQty) => {
  const existing = _warehouseStock.find((s) => s.warehouseId === warehouseId && s.variantId === variantId);
  if (existing) {
    _warehouseStock = _warehouseStock.map((s) => (s === existing ? { ...s, minQty: Number(minQty) || 0 } : s));
  } else {
    _warehouseStock = [..._warehouseStock, { id: `ws-${Date.now()}`, warehouseId, variantId, qty: 0, minQty: Number(minQty) || 0 }];
  }
};

// ── Stock Transfers ───────────────────────────────────────────────────────────
let _transfers = [
  {
    id: "tr1", transferNo: "TRF-2025-001",
    fromWarehouseId: "wh1", fromWarehouseName: "Main Warehouse",
    toWarehouseId:   "wh2", toWarehouseName:   "North Branch Store",
    date: "2025-04-10", status: "Completed", approvedBy: "Finance Manager",
    notes: "Restocking branch",
    items: [
      { variantId: "v1", productId: "v1", productName: "Wireless Mouse", sku: "SKU-MSE-001-BLK", variantName: "Black — Standard", qty: 20, unit: "pcs" },
      { variantId: "v3", productId: "v3", productName: "Cotton T-Shirt",  sku: "SKU-TS-100-NVY-M", variantName: "Navy M", qty: 30, unit: "pcs" },
    ],
    createdAt: "2025-04-09T10:00:00.000Z",
  },
  {
    id: "tr2", transferNo: "TRF-2025-002",
    fromWarehouseId: "wh3", fromWarehouseName: "Raw Materials Store",
    toWarehouseId:   "wh1", toWarehouseName:   "Main Warehouse",
    date: "2025-04-15", status: "Pending", approvedBy: null,
    notes: "For production batch",
    items: [
      { variantId: "v4", productId: "v4", productName: "Olive Oil 1L", sku: "SKU-OIL-1L-GLS", variantName: "1L Bottle", qty: 50, unit: "liter" },
    ],
    createdAt: "2025-04-14T14:30:00.000Z",
  },
  {
    id: "tr3", transferNo: "TRF-2025-003",
    fromWarehouseId: "wh1", fromWarehouseName: "Main Warehouse",
    toWarehouseId:   "wh4", toWarehouseName:   "Cold Storage",
    date: "2025-03-20", status: "Completed", approvedBy: "Warehouse Manager",
    notes: "",
    items: [
      { variantId: "v4", productId: "v4", productName: "Olive Oil 1L", sku: "SKU-OIL-1L-GLS", variantName: "1L Bottle", qty: 75, unit: "liter" },
    ],
    createdAt: "2025-03-19T09:00:00.000Z",
  },
];

export const getTransfers    = ()   => [..._transfers];
export const getTransferById = (id) => _transfers.find((t) => t.id === id) || null;
export const getWarehouseTransfers = (warehouseId) =>
  _transfers.filter((t) => t.fromWarehouseId === warehouseId || t.toWarehouseId === warehouseId);

export function createTransfer(data) {
  const entry = {
    ...data,
    id: `tr-${Date.now()}`,
    transferNo: `TRF-${dayjs().year()}-${String(_transfers.length + 1).padStart(3, "0")}`,
    status: "Pending",
    createdAt: dayjs().toISOString(),
  };
  _transfers = [entry, ..._transfers];
  return entry;
}

export function approveTransfer(id, approvedBy) {
  _transfers = _transfers.map((t) => {
    if (t.id !== id) return t;
    t.items?.forEach((item) => {
      const variantId = item.variantId || item.productId;
      if (!variantId) return;
      adjustWarehouseStock(t.fromWarehouseId, variantId, "subtract", item.qty);
      adjustWarehouseStock(t.toWarehouseId, variantId, "add", item.qty);
    });
    return { ...t, status: "Completed", approvedBy };
  });
}

// ── Goods Receipt Notes (GRN) ─────────────────────────────────────────────────
let _grns = [
  {
    id: "grn1", grnNo: "GRN-2025-001",
    warehouseId: "wh1", warehouseName: "Main Warehouse",
    supplierId: "sup1", supplierName: "Tech Parts Co.",
    poReference: "PO-2025-011",
    date: "2025-04-05", status: "Received", receivedBy: "Ahmed Al-Rashidi",
    notes: "All items in good condition",
    items: [
      { variantId: "v1", productId: "v1", productName: "Wireless Mouse", sku: "SKU-MSE-001-BLK", variantName: "Black — Standard", orderedQty: 100, receivedQty: 100, unit: "pcs", unitCost: 25 },
      { variantId: "v2", productId: "v2", productName: "Wireless Mouse", sku: "SKU-MSE-001-WHT", variantName: "White — Standard", orderedQty: 50,  receivedQty: 48,  unit: "pcs", unitCost: 25, notes: "2 pcs damaged" },
    ],
    stockApplied: true,
    createdAt: "2025-04-05T09:30:00.000Z",
  },
  {
    id: "grn2", grnNo: "GRN-2025-002",
    warehouseId: "wh3", warehouseName: "Raw Materials Store",
    supplierId: "sup2", supplierName: "Fabric World LLC",
    poReference: "PO-2025-015",
    date: "2025-04-12", status: "Partial", receivedBy: "Omar Al-Farouq",
    notes: "Balance pending delivery",
    items: [
      { variantId: "v3", productId: "v3", productName: "Cotton T-Shirt", sku: "SKU-TS-100-NVY-M", variantName: "Navy M", orderedQty: 300, receivedQty: 150, unit: "pcs", unitCost: 12 },
    ],
    stockApplied: true,
    createdAt: "2025-04-12T11:00:00.000Z",
  },
  {
    id: "grn3", grnNo: "GRN-2025-003",
    warehouseId: "wh1", warehouseName: "Main Warehouse",
    supplierId: "sup1", supplierName: "Tech Parts Co.",
    poReference: "PO-2025-020",
    date: "2025-04-20", status: "Pending", receivedBy: "",
    notes: "Awaiting delivery — do not count as available stock yet.",
    items: [
      { variantId: "v1", productId: "v1", productName: "Wireless Mouse", sku: "SKU-MSE-001-BLK", variantName: "Black — Standard", orderedQty: 60, receivedQty: 60, unit: "pcs", unitCost: 25 },
    ],
    stockApplied: false,
    createdAt: "2025-04-19T10:00:00.000Z",
  },
];

export const getGRNs    = ()   => [..._grns];
export const getGRNById = (id) => _grns.find((g) => g.id === id) || null;
export const getWarehouseGRNs = (warehouseId) => _grns.filter((g) => g.warehouseId === warehouseId);

const applyGRNStock = (grn) => {
  grn.items?.forEach((item) => {
    const variantId = item.variantId || item.productId;
    if (!variantId || !item.receivedQty) return;
    adjustWarehouseStock(grn.warehouseId, variantId, "add", item.receivedQty);
  });
};

export function createGRN(data) {
  const stockApplied = data.status === "Received" || data.status === "Partial";
  const entry = {
    ...data,
    id: `grn-${Date.now()}`,
    grnNo: `GRN-${dayjs().year()}-${String(_grns.length + 1).padStart(3, "0")}`,
    stockApplied,
    createdAt: dayjs().toISOString(),
  };
  _grns = [entry, ..._grns];
  if (stockApplied) applyGRNStock(entry);
  return entry;
}

/**
 * Progress a Pending/Partial GRN to Received (or Partial) later — mirrors
 * Transfer's Pending→Approve flow. Stock is applied exactly once: if this
 * GRN's items were already applied at creation, changing status again does
 * not double-add them.
 */
export function updateGRNStatus(id, status) {
  const grn = _grns.find((g) => g.id === id);
  if (!grn) return;
  const shouldApply = !grn.stockApplied && (status === "Received" || status === "Partial");
  if (shouldApply) applyGRNStock(grn);
  _grns = _grns.map((g) => (g.id === id ? { ...g, status, stockApplied: g.stockApplied || shouldApply } : g));
}

// ── Stock Issues / Dispatch (outbound — stock leaving the warehouse system) ────
export const ISSUE_TYPE_OPTS = [
  { id: "Internal Use",   title: "Internal Use" },
  { id: "Sample",         title: "Sample / Demo" },
  { id: "Damage",         title: "Damage / Write-off" },
  { id: "Other",          title: "Other" },
];

let _stockIssues = [
  {
    id: "iss1", issueNo: "ISS-2025-001",
    warehouseId: "wh1", warehouseName: "Main Warehouse",
    date: "2025-04-08", issueType: "Sample", issuedTo: "Sales Team — Trade Show",
    reference: "", notes: "Demo units for regional trade show.",
    issuedBy: "Warehouse Manager",
    items: [
      { variantId: "v1", productName: "Wireless Mouse", sku: "SKU-MSE-001-BLK", variantName: "Black — Standard", qty: 5, unit: "pcs" },
    ],
    createdAt: "2025-04-08T09:00:00.000Z",
  },
];

export const getStockIssues = () => [..._stockIssues];
export const getStockIssueById = (id) => _stockIssues.find((i) => i.id === id) || null;
export const getWarehouseStockIssues = (warehouseId) => _stockIssues.filter((i) => i.warehouseId === warehouseId);

export function createStockIssue(data) {
  const entry = {
    ...data,
    id: `iss-${Date.now()}`,
    issueNo: `ISS-${dayjs().year()}-${String(_stockIssues.length + 1).padStart(3, "0")}`,
    createdAt: dayjs().toISOString(),
  };
  _stockIssues = [entry, ..._stockIssues];
  data.items?.forEach((item) => {
    const variantId = item.variantId || item.productId;
    if (!variantId || !item.qty) return;
    adjustWarehouseStock(data.warehouseId, variantId, "subtract", item.qty);
  });
  return entry;
}

// ── Constants ─────────────────────────────────────────────────────────────────
import { activeInactiveOptions } from "global/constant";
export const WAREHOUSE_STATUS_OPTS = activeInactiveOptions;

export const TRANSFER_STATUS_OPTS = [
  { id: "Pending",   title: "Pending" },
  { id: "Completed", title: "Completed" },
  { id: "Cancelled", title: "Cancelled" },
];

export const GRN_STATUS_OPTS = [
  { id: "Received", title: "Fully Received" },
  { id: "Partial",  title: "Partial" },
  { id: "Pending",  title: "Pending" },
];
