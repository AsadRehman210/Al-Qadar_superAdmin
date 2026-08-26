import { FAKE_PRODUCTS, isRawMaterialProduct } from "./productFakeData";

export const FAKE_VARIANT_RECORDS = [
  {
    id: "v1",
    productId: "1",
    variantName: "Black — Standard",
    sku: "SKU-MSE-001-BLK",
    attributes: { Size: "One size", Color: "Black", Material: "Plastic" },
    costPrice: 20,
    salePrice: 45,
    stockQuantity: 120,
    createdAt: "2025-01-10T08:30:00.000Z",
    updatedAt: "2025-03-01T14:00:00.000Z",
  },
  {
    id: "v2",
    productId: "1",
    variantName: "White — Standard",
    sku: "SKU-MSE-001-WHT",
    attributes: { Size: "One size", Color: "White", Material: "Plastic" },
    costPrice: 20,
    salePrice: 45,
    stockQuantity: 85,
    createdAt: "2025-01-10T08:35:00.000Z",
    updatedAt: "2025-03-01T14:00:00.000Z",
  },
  {
    id: "v3",
    productId: "2",
    variantName: "Navy M",
    sku: "SKU-TS-100-NVY-M",
    attributes: { Size: "M", Color: "Navy", Material: "Cotton" },
    costPrice: 10,
    salePrice: 29.99,
    stockQuantity: 200,
    createdAt: "2025-02-05T11:00:00.000Z",
    updatedAt: "2025-02-20T09:15:00.000Z",
  },
  {
    id: "v4",
    productId: "3",
    variantName: "1L Bottle",
    sku: "SKU-OIL-1L-GLS",
    attributes: { Size: "1L", Color: "—", Material: "Glass" },
    costPrice: 15,
    salePrice: 32,
    stockQuantity: 40,
    createdAt: "2024-11-01T10:00:00.000Z",
    updatedAt: "2025-01-28T16:45:00.000Z",
  },
  {
    id: "v5",
    productId: "rm1",
    variantName: "Standard",
    sku: "RAW-PL-01",
    attributes: { Color: "Black" },
    costPrice: 4,
    salePrice: 4,
    stockQuantity: 500,
    createdAt: "2024-06-01T10:00:00.000Z",
    updatedAt: "2024-06-01T10:00:00.000Z",
  },
  {
    id: "v6",
    productId: "rm2",
    variantName: "Standard",
    sku: "RAW-USB-02",
    attributes: {},
    costPrice: 1.8,
    salePrice: 1.8,
    stockQuantity: 1000,
    createdAt: "2024-06-01T10:00:00.000Z",
    updatedAt: "2024-06-01T10:00:00.000Z",
  },
  {
    id: "v7",
    productId: "rm3",
    variantName: "Standard",
    sku: "RAW-TX-100",
    attributes: {},
    costPrice: 3.2,
    salePrice: 3.2,
    stockQuantity: 800,
    createdAt: "2024-06-01T10:00:00.000Z",
    updatedAt: "2024-06-01T10:00:00.000Z",
  },
  {
    id: "v8",
    productId: "rm4",
    variantName: "Standard",
    sku: "RAW-ACC-01",
    attributes: {},
    costPrice: 0.6,
    salePrice: 0.6,
    stockQuantity: 2000,
    createdAt: "2024-06-01T10:00:00.000Z",
    updatedAt: "2024-06-01T10:00:00.000Z",
  },
  {
    id: "v9",
    productId: "rm5",
    variantName: "Standard",
    sku: "RAW-GL-1L",
    attributes: {},
    costPrice: 1.5,
    salePrice: 1.5,
    stockQuantity: 600,
    createdAt: "2024-06-01T10:00:00.000Z",
    updatedAt: "2024-06-01T10:00:00.000Z",
  },
];

export const productNameById = (productId) =>
  FAKE_PRODUCTS.find((p) => p.id === productId)?.productName ?? "—";

export const variantById = (variantId) =>
  FAKE_VARIANT_RECORDS.find((v) => v.id === variantId) ?? null;

/** Variants that belong to Physical (stock-tracked) products only. */
export const getStockTrackedVariants = () =>
  FAKE_VARIANT_RECORDS.filter((v) => {
    const product = FAKE_PRODUCTS.find((p) => p.id === v.productId);
    return (product?.productType || "Physical") === "Physical";
  });

/** Raw materials — physical items consumed by production, never sold directly. */
export const getRawMaterialVariants = () =>
  getStockTrackedVariants().filter((v) => isRawMaterialProduct(FAKE_PRODUCTS.find((p) => p.id === v.productId)));

/** Finished goods — physical items that can be the output of a production order. */
export const getFinishedGoodVariants = () =>
  getStockTrackedVariants().filter((v) => !isRawMaterialProduct(FAKE_PRODUCTS.find((p) => p.id === v.productId)));

/** Weighted-average cost update after a production batch adds new stock at a new unit cost. */
export function updateVariantCostWeightedAverage(variantId, existingQty, newQty, newBatchUnitCost) {
  const variant = variantById(variantId);
  if (!variant) return;
  const oldQty = Math.max(0, Number(existingQty) || 0);
  const addedQty = Math.max(0, Number(newQty) || 0);
  const oldCost = Number(variant.costPrice) || 0;
  const totalQty = oldQty + addedQty;
  const weightedCost = totalQty > 0 ? (oldQty * oldCost + addedQty * newBatchUnitCost) / totalQty : newBatchUnitCost;
  const rounded = Math.round(weightedCost * 100) / 100;
  variant.costPrice = rounded;
  const product = FAKE_PRODUCTS.find((p) => p.id === variant.productId);
  if (product) product.baseCostPrice = rounded;
  return rounded;
}

export const formatAttributes = (attrs) => {
  if (!attrs || typeof attrs !== "object") return "—";
  try {
    return JSON.stringify(attrs);
  } catch {
    return "—";
  }
};
