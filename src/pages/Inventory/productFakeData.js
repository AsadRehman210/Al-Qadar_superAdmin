import { categoryNameById } from "./categoryFakeData";

export const OTHER_BRAND_ID = "OTHER";

export { rootCategories, childCategories, categoryNameById } from "./categoryFakeData";

/** @deprecated Use categoryNameById — kept for Product detail/table helpers */
export const categoryLabel = categoryNameById;
export const subcategoryLabel = categoryNameById;

export const FAKE_BRANDS = [
  { id: "b1", name: "Generic" },
  { id: "b2", name: "Acme Co." },
  { id: "b3", name: "Nova Brand" },
  { id: OTHER_BRAND_ID, name: "Other" },
];

export const UNIT_OPTIONS = [
  { id: "pcs", title: "product:unit_pcs" },
  { id: "kg", title: "product:unit_kg" },
  { id: "liter", title: "product:unit_liter" },
  { id: "box", title: "product:unit_box" },
  { id: "meter", title: "product:unit_meter" },
];

export const STATUS_OPTIONS = [
  { title: "product:status_active", id: "Active" },
  { title: "product:status_inactive", id: "Inactive" },
];

/** Product type — determines which fields/flows apply (stock tracking is Physical-only). */
export const PRODUCT_TYPE_OPTIONS = [
  { id: "Physical", title: "product:type_physical" },
  { id: "Service", title: "product:type_service" },
  { id: "Digital", title: "product:type_digital" },
];

export const isStockTracked = (product) => (product?.productType || "Physical") === "Physical";
export const isRawMaterialProduct = (product) => isStockTracked(product) && !!product?.isRawMaterial;

export const BILLING_UNIT_OPTIONS = [
  { id: "hourly", title: "product:billing_hourly" },
  { id: "fixed", title: "product:billing_fixed" },
  { id: "per_session", title: "product:billing_per_session" },
  { id: "per_day", title: "product:billing_per_day" },
];

export const DELIVERY_METHOD_OPTIONS = [
  { id: "license_key", title: "product:delivery_license_key" },
  { id: "download_link", title: "product:delivery_download_link" },
  { id: "email_delivery", title: "product:delivery_email" },
  { id: "account_access", title: "product:delivery_account_access" },
];

export const FAKE_PRODUCTS = [
  {
    id: "1",
    adminId: "adm-1",
    merchantId: null,
    productName: "Wireless Mouse",
    sku: "SKU-MSE-001",
    productType: "Physical",
    categoryId: "c1",
    subcategoryId: "sc2",
    brandId: "b2",
    brandCustom: "",
    unit: "pcs",
    description: "Ergonomic wireless mouse with USB receiver.",
    baseCostPrice: 25,
    baseSalePrice: 45,
    reorderLevel: 20,
    supplierId: "sup1",
    supplierName: "Tech Parts Co.",
    variants: [
      { size: "", color: "Black", attributes: "USB-A receiver" },
      { size: "", color: "White", attributes: "USB-A receiver" },
    ],
    status: "Active",
    createdAt: "2025-01-10T08:30:00.000Z",
    updatedAt: "2025-03-01T14:00:00.000Z",
  },
  {
    id: "2",
    adminId: "adm-2",
    merchantId: "mer-2",
    productName: "Cotton T-Shirt",
    sku: "SKU-TS-100",
    productType: "Physical",
    categoryId: "c2",
    subcategoryId: "sc3",
    brandId: "b1",
    brandCustom: "",
    unit: "pcs",
    description: "Plain cotton tee.",
    baseCostPrice: 12,
    baseSalePrice: 29.99,
    reorderLevel: 50,
    supplierId: "sup2",
    supplierName: "Fabric World LLC",
    variants: [
      { size: "S", color: "Navy", attributes: "" },
      { size: "M", color: "Navy", attributes: "" },
      { size: "L", color: "White", attributes: "" },
    ],
    status: "Active",
    createdAt: "2025-02-05T11:00:00.000Z",
    updatedAt: "2025-02-20T09:15:00.000Z",
  },
  {
    id: "3",
    adminId: "adm-3",
    merchantId: null,
    productName: "Olive Oil 1L",
    sku: "SKU-OIL-1L",
    productType: "Physical",
    categoryId: "c3",
    subcategoryId: "sc5",
    brandId: OTHER_BRAND_ID,
    brandCustom: "Mediterranean Farms",
    unit: "liter",
    description: "Extra virgin olive oil.",
    baseCostPrice: 18,
    baseSalePrice: 32,
    reorderLevel: 30,
    supplierId: null,
    supplierName: "",
    variants: [{ size: "", color: "", attributes: "Glass bottle" }],
    status: "Inactive",
    createdAt: "2024-11-01T10:00:00.000Z",
    updatedAt: "2025-01-28T16:45:00.000Z",
  },
  {
    id: "4",
    adminId: "adm-4",
    merchantId: "mer-4",
    productName: "Onsite Installation Service",
    sku: "SVC-INSTALL-01",
    productType: "Service",
    categoryId: "c1",
    subcategoryId: "sc2",
    brandId: "b1",
    brandCustom: "",
    unit: "",
    description: "Technician visit to install and configure hardware on-site.",
    baseCostPrice: 40,
    baseSalePrice: 120,
    billingUnit: "hourly",
    estimatedDuration: "2",
    serviceProvider: "Field Services Team",
    reorderLevel: null,
    supplierId: null,
    supplierName: "",
    variants: [],
    status: "Active",
    createdAt: "2025-02-15T09:00:00.000Z",
    updatedAt: "2025-02-15T09:00:00.000Z",
  },
  {
    id: "rm1",
    adminId: "adm-1",
    merchantId: "mer-7",
    productName: "Plastic Granules (Black)",
    sku: "RAW-PL-01",
    productType: "Physical",
    isRawMaterial: true,
    categoryId: "c4",
    subcategoryId: "",
    brandId: "b1",
    brandCustom: "",
    unit: "kg",
    description: "Raw plastic granules used to mould mouse housings.",
    baseCostPrice: 4,
    baseSalePrice: 4,
    reorderLevel: 50,
    supplierId: "sup1",
    supplierName: "Tech Parts Co.",
    variants: [],
    status: "Active",
    createdAt: "2024-06-01T10:00:00.000Z",
    updatedAt: "2024-06-01T10:00:00.000Z",
  },
  {
    id: "rm2",
    adminId: "adm-2",
    merchantId: null,
    productName: "USB Receiver Module",
    sku: "RAW-USB-02",
    productType: "Physical",
    isRawMaterial: true,
    categoryId: "c4",
    subcategoryId: "",
    brandId: "b1",
    brandCustom: "",
    unit: "pcs",
    description: "USB receiver module for wireless peripherals.",
    baseCostPrice: 1.8,
    baseSalePrice: 1.8,
    reorderLevel: 200,
    supplierId: "sup1",
    supplierName: "Tech Parts Co.",
    variants: [],
    status: "Active",
    createdAt: "2024-06-01T10:00:00.000Z",
    updatedAt: "2024-06-01T10:00:00.000Z",
  },
  {
    id: "rm3",
    adminId: "adm-3",
    merchantId: "mer-9",
    productName: "Cotton Fabric Roll",
    sku: "RAW-TX-100",
    productType: "Physical",
    isRawMaterial: true,
    categoryId: "c4",
    subcategoryId: "",
    brandId: "b1",
    brandCustom: "",
    unit: "meter",
    description: "Raw cotton fabric roll for cutting and sewing.",
    baseCostPrice: 3.2,
    baseSalePrice: 3.2,
    reorderLevel: 100,
    supplierId: "sup2",
    supplierName: "Fabric World LLC",
    variants: [],
    status: "Active",
    createdAt: "2024-06-01T10:00:00.000Z",
    updatedAt: "2024-06-01T10:00:00.000Z",
  },
  {
    id: "rm4",
    adminId: "adm-4",
    merchantId: null,
    productName: "Thread & Labels",
    sku: "RAW-ACC-01",
    productType: "Physical",
    isRawMaterial: true,
    categoryId: "c4",
    subcategoryId: "",
    brandId: "b1",
    brandCustom: "",
    unit: "pcs",
    description: "Sewing thread and care labels.",
    baseCostPrice: 0.6,
    baseSalePrice: 0.6,
    reorderLevel: 100,
    supplierId: "sup2",
    supplierName: "Fabric World LLC",
    variants: [],
    status: "Active",
    createdAt: "2024-06-01T10:00:00.000Z",
    updatedAt: "2024-06-01T10:00:00.000Z",
  },
  {
    id: "rm5",
    adminId: "adm-5",
    merchantId: "mer-5",
    productName: "Glass Bottle 1L",
    sku: "RAW-GL-1L",
    productType: "Physical",
    isRawMaterial: true,
    categoryId: "c4",
    subcategoryId: "",
    brandId: "b1",
    brandCustom: "",
    unit: "pcs",
    description: "Empty 1L glass bottle for bottling oil.",
    baseCostPrice: 1.5,
    baseSalePrice: 1.5,
    reorderLevel: 100,
    supplierId: null,
    supplierName: "",
    variants: [],
    status: "Active",
    createdAt: "2024-06-01T10:00:00.000Z",
    updatedAt: "2024-06-01T10:00:00.000Z",
  },
  {
    id: "5",
    adminId: "adm-5",
    merchantId: null,
    productName: "Design Suite — Pro License",
    sku: "DIG-DSGN-PRO",
    productType: "Digital",
    categoryId: "c1",
    subcategoryId: "sc2",
    brandId: "b3",
    brandCustom: "",
    unit: "",
    description: "Annual license for the Pro tier of the design suite.",
    baseCostPrice: 60,
    baseSalePrice: 149,
    deliveryMethod: "license_key",
    licenseSeats: 1,
    downloadUrl: "",
    reorderLevel: null,
    supplierId: null,
    supplierName: "",
    variants: [],
    status: "Active",
    createdAt: "2025-03-05T10:00:00.000Z",
    updatedAt: "2025-03-05T10:00:00.000Z",
  },
];

export const brandLabel = (product) => {
  if (!product) return "—";
  if (product.brandId === OTHER_BRAND_ID && product.brandCustom) {
    return product.brandCustom;
  }
  return FAKE_BRANDS.find((b) => b.id === product.brandId)?.name ?? "—";
};

export const getProducts = () => [...FAKE_PRODUCTS];
export const getProductById = (id) => FAKE_PRODUCTS.find((p) => p.id === id) || null;
export const productTypeOf = (productId) => getProductById(productId)?.productType || "Physical";

// ── Bulk import ────────────────────────────────────────────────────────────
export function createProductsBulk(rows) {
  const now = new Date().toISOString();
  const created = rows.map((row, i) => ({
    ...row,
    id: `p-${Date.now()}-${i}`,
    variants: [],
    images: [],
    documents: [],
    createdAt: now,
    updatedAt: now,
  }));
  FAKE_PRODUCTS.push(...created);
  return created;
}

// ── Images & documents ───────────────────────────────────────────────────────
export function setProductImage(productId, imageUrl) {
  const p = getProductById(productId);
  if (p) p.image = imageUrl;
}

export function addProductDocument(productId, doc) {
  const p = getProductById(productId);
  if (!p) return;
  if (!p.documents) p.documents = [];
  p.documents = [{ id: `doc-${Date.now()}`, uploadedAt: new Date().toISOString(), ...doc }, ...p.documents];
}

export function removeProductDocument(productId, docId) {
  const p = getProductById(productId);
  if (!p) return;
  p.documents = (p.documents || []).filter((d) => d.id !== docId);
}
