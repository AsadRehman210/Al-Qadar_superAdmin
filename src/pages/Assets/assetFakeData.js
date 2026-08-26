import { FAKE_EMPLOYEES } from "pages/Employees/employeesFakeData";
import { FAKE_ADMINS } from "pages/AdminManagement/adminFakeData";
import { FAKE_MERCHANTS } from "pages/MerchantManagement/merchantFakeData";
import dayjs from "dayjs";

const adminIdAt = (i) => FAKE_ADMINS[i % FAKE_ADMINS.length]?.id;
// Even index -> record belongs to the Admin directly (merchantId null).
// Odd index  -> record belongs to one of that Admin's Merchants.
const merchantIdFor = (adminId, i) => {
  if (i % 2 === 0) return null;
  const merchants = FAKE_MERCHANTS.filter((m) => m.adminId === adminId);
  return merchants.length ? merchants[i % merchants.length].id : null;
};

/** @typedef {'Active' | 'Inactive'} CategoryStatus */
/** @typedef {'In use' | 'In storage' | 'Maintenance' | 'Disposed'} AssetStatus */
/** @typedef {'straight_line' | 'declining'} DepreciationMethod */

let _categories = [
  { id: "ac1", code: "IT",  name: "IT Equipment",  description: "Computers, monitors, networking gear.", status: "Active", createdAt: "2024-06-01T10:00:00.000Z", updatedAt: "2025-01-15T14:00:00.000Z", adminId: adminIdAt(0), merchantId: merchantIdFor(adminIdAt(0), 0) },
  { id: "ac2", code: "FUR", name: "Furniture",      description: "Desks, chairs, cabinets.",              status: "Active", createdAt: "2024-06-01T10:00:00.000Z", updatedAt: "2025-02-01T09:00:00.000Z", adminId: adminIdAt(1), merchantId: merchantIdFor(adminIdAt(1), 1) },
  { id: "ac3", code: "VEH", name: "Vehicles",       description: "Company cars and vans.",                status: "Active", createdAt: "2024-08-10T08:00:00.000Z", updatedAt: "2025-03-01T11:30:00.000Z", adminId: adminIdAt(2), merchantId: merchantIdFor(adminIdAt(2), 2) },
];

export const FAKE_ASSET_CATEGORIES = _categories;
export const getAssetCategories = () => [..._categories];
export const categoryNameById = (id) => _categories.find((c) => c.id === id)?.name ?? "—";

export const ASSET_STATUS_OPTIONS = ["In use", "In storage", "Maintenance", "Disposed"];

const activeEmps = FAKE_EMPLOYEES.filter((e) => e.status === "active");

let _assets = [
  {
    id: "as1",
    adminId: adminIdAt(0),
    merchantId: merchantIdFor(adminIdAt(0), 0),
    assetTag: "AST-2024-001",
    name: "Dell Latitude 5540",
    categoryId: "ac1",
    serialNumber: "SN-DELL-77821",
    location: "HQ — Floor 3 — IT Room",
    purchaseDate: "2024-03-12",
    purchaseCost: 4200,
    warrantyUntil: "2027-03-12",
    currentValue: 3200,
    currency: "SAR",
    status: "In use",
    notes: "Assigned to Operations.",
    // Depreciation
    depreciationMethod: "straight_line",
    usefulLifeYears: 5,
    salvageValue: 200,
    // Assignment
    assignedToId: activeEmps[0]?._id || null,
    assignedToName: activeEmps[0]?.name || null,
    assignedDate: "2024-04-01",
    returnDate: null,
    assignmentHistory: [
      { id: "ah1", employeeId: activeEmps[0]?._id, employeeName: activeEmps[0]?.name, assignedDate: "2024-04-01", returnDate: null, notes: "Permanent assignment", assignedBy: "IT Admin" },
    ],
    // Maintenance
    maintenanceHistory: [
      { id: "mh1", date: "2024-09-15", type: "Scheduled", description: "Annual checkup and software updates", cost: 150, vendor: "Dell Service", status: "Completed", nextMaintenanceDate: "2025-09-15" },
    ],
    // Insurance
    insurance: { policyNo: "POL-IT-2024-001", provider: "Saudi Insurance Co.", startDate: "2024-03-12", expiryDate: "2026-03-12", premiumAmount: 320, coverageAmount: 4200, notes: "" },
    // Disposal
    disposal: null,
    // Location history
    locationHistory: [
      { id: "lh1", location: "HQ — Floor 3 — IT Room", date: "2024-03-15", notes: "Initial placement on purchase", movedBy: "IT Admin" },
    ],
    // Documents
    documents: [
      { id: "doc1", name: "Invoice_AST-2024-001.pdf", docType: "Invoice", uploadedAt: "2024-03-15T10:00:00.000Z", uploadedBy: "IT Admin", url: null },
      { id: "doc2", name: "Warranty_Card.pdf", docType: "Warranty Card", uploadedAt: "2024-03-16T09:00:00.000Z", uploadedBy: "IT Admin", url: null },
    ],
    createdAt: "2024-03-15T10:00:00.000Z",
    updatedAt: "2025-02-10T16:00:00.000Z",
  },
  {
    id: "as2",
    adminId: adminIdAt(1),
    merchantId: merchantIdFor(adminIdAt(1), 1),
    assetTag: "AST-2024-014",
    name: "Ergonomic Office Chair",
    categoryId: "ac2",
    serialNumber: "—",
    location: "HQ — Floor 2 — Open office",
    purchaseDate: "2024-05-01",
    purchaseCost: 650,
    warrantyUntil: "2026-05-01",
    currentValue: 450,
    currency: "SAR",
    status: "In use",
    notes: "",
    depreciationMethod: "straight_line",
    usefulLifeYears: 7,
    salvageValue: 50,
    assignedToId: activeEmps[1]?._id || null,
    assignedToName: activeEmps[1]?.name || null,
    assignedDate: "2024-05-10",
    returnDate: null,
    assignmentHistory: [
      { id: "ah2", employeeId: activeEmps[1]?._id, employeeName: activeEmps[1]?.name, assignedDate: "2024-05-10", returnDate: null, notes: "", assignedBy: "HR Admin" },
    ],
    maintenanceHistory: [],
    insurance: null,
    disposal: null,
    locationHistory: [
      { id: "lh2", location: "HQ — Floor 2 — Open office", date: "2024-05-01", notes: "Initial placement on purchase", movedBy: "HR Admin" },
    ],
    documents: [],
    createdAt: "2024-05-05T09:00:00.000Z",
    updatedAt: "2025-01-20T12:00:00.000Z",
  },
  {
    id: "as3",
    adminId: adminIdAt(2),
    merchantId: merchantIdFor(adminIdAt(2), 2),
    assetTag: "AST-2023-088",
    name: "Toyota Hiace Van",
    categoryId: "ac3",
    serialNumber: "VIN-JT1234567890",
    location: "Warehouse — Bay 2",
    purchaseDate: "2023-11-20",
    purchaseCost: 78000,
    warrantyUntil: "",
    currentValue: 45000,
    currency: "SAR",
    status: "Maintenance",
    notes: "Scheduled service.",
    depreciationMethod: "declining",
    usefulLifeYears: 10,
    salvageValue: 5000,
    assignedToId: null,
    assignedToName: null,
    assignedDate: null,
    returnDate: null,
    assignmentHistory: [
      { id: "ah3", employeeId: activeEmps[2]?._id, employeeName: activeEmps[2]?.name, assignedDate: "2024-01-01", returnDate: "2025-02-01", notes: "Returned for service", assignedBy: "Fleet Manager" },
    ],
    maintenanceHistory: [
      { id: "mh2", date: "2025-03-28", type: "Breakdown", description: "Engine oil leak repair", cost: 2200, vendor: "Al-Jazirah Auto", status: "In Progress", nextMaintenanceDate: "2025-09-28" },
      { id: "mh3", date: "2024-09-20", type: "Scheduled", description: "40,000 km service", cost: 850, vendor: "Al-Jazirah Auto", status: "Completed", nextMaintenanceDate: "2025-03-20" },
    ],
    insurance: { policyNo: "VEH-POL-2023-088", provider: "Tawuniya Insurance", startDate: "2023-11-20", expiryDate: "2026-11-20", premiumAmount: 3500, coverageAmount: 78000, notes: "Comprehensive cover" },
    disposal: null,
    locationHistory: [
      { id: "lh3", location: "Warehouse — Bay 2", date: "2025-02-01", notes: "Returned from field assignment for service", movedBy: "Fleet Manager" },
      { id: "lh4", location: "HQ — Parking", date: "2023-11-25", notes: "Initial placement on purchase", movedBy: "Fleet Manager" },
    ],
    documents: [
      { id: "doc3", name: "Vehicle_Registration.pdf", docType: "Registration", uploadedAt: "2023-11-25T08:00:00.000Z", uploadedBy: "Fleet Manager", url: null },
    ],
    createdAt: "2023-11-25T08:00:00.000Z",
    updatedAt: "2025-03-28T10:00:00.000Z",
  },
  {
    id: "as4",
    adminId: adminIdAt(3),
    merchantId: merchantIdFor(adminIdAt(3), 3),
    assetTag: "AST-2022-007",
    name: "HP LaserJet Pro Printer",
    categoryId: "ac1",
    serialNumber: "SN-HP-92017",
    location: "HQ — Floor 1 — Admin Room",
    purchaseDate: "2022-01-15",
    purchaseCost: 1800,
    warrantyUntil: "2024-01-15",
    currentValue: 200,
    currency: "SAR",
    status: "Disposed",
    notes: "End of life — replaced.",
    depreciationMethod: "straight_line",
    usefulLifeYears: 3,
    salvageValue: 100,
    assignedToId: null,
    assignedToName: null,
    assignedDate: null,
    returnDate: null,
    assignmentHistory: [],
    maintenanceHistory: [],
    insurance: null,
    disposal: {
      date: "2025-01-10",
      method: "Scrapped",
      salePrice: 150,
      reason: "Unrepairable — drum failure",
      approvedBy: "Finance Manager",
      journalEntry: {
        date: "2025-01-10",
        lines: [
          { account: "Accumulated Depreciation — IT Equipment", dr: 1600, cr: 0 },
          { account: "Loss on Disposal", dr: 50, cr: 0 },
          { account: "IT Equipment (Cost)", dr: 0, cr: 1800 },
          { account: "Cash / Scrap Proceeds", dr: 150, cr: 0 },
        ],
        notes: "Disposal of HP LaserJet Pro — AST-2022-007",
      },
    },
    locationHistory: [
      { id: "lh5", location: "HQ — Floor 1 — Admin Room", date: "2022-01-20", notes: "Initial placement on purchase", movedBy: "IT Admin" },
    ],
    documents: [],
    createdAt: "2022-01-20T10:00:00.000Z",
    updatedAt: "2025-01-10T14:00:00.000Z",
  },
];

export const FAKE_ASSETS = _assets;
export const getAssets = () => [..._assets];
export const getAssetById = (id) => _assets.find((a) => a.id === id || a.id === decodeURIComponent(id)) || null;

export function createAsset(data) {
  const newAsset = {
    ...data,
    id: `as-${Date.now()}`,
    createdAt: dayjs().toISOString(),
    updatedAt: dayjs().toISOString(),
    assignmentHistory: [],
    maintenanceHistory: [],
    disposal: null,
    locationHistory: data.location
      ? [{ id: `lh-${Date.now()}`, location: data.location, date: dayjs().format("YYYY-MM-DD"), notes: "Initial placement on purchase", movedBy: "Admin" }]
      : [],
    documents: [],
  };
  _assets = [..._assets, newAsset];
  return newAsset.id;
}
export function updateAsset(id, data) {
  _assets = _assets.map((a) => a.id === id ? { ...a, ...data, updatedAt: dayjs().toISOString() } : a);
}
export function deleteAsset(id) {
  _assets = _assets.filter((a) => a.id !== id);
}

// ── Depreciation helpers ──────────────────────────────────────────────────────
export const calcDepreciationSchedule = (asset) => {
  const cost = parseFloat(asset.purchaseCost) || parseFloat(asset.currentValue) || 0;
  const salvage = parseFloat(asset.salvageValue) || 0;
  const years = parseInt(asset.usefulLifeYears) || 5;
  const method = asset.depreciationMethod || "straight_line";
  const purchaseDate = asset.purchaseDate ? dayjs(asset.purchaseDate) : dayjs();
  const rows = [];

  if (method === "straight_line") {
    const annualDep = (cost - salvage) / years;
    let bookValue = cost;
    for (let y = 1; y <= years; y++) {
      const dep = Math.round(annualDep * 100) / 100;
      bookValue = Math.max(salvage, Math.round((bookValue - dep) * 100) / 100);
      rows.push({ year: y, date: purchaseDate.add(y, "year").format("YYYY-MM-DD"), depreciation: dep, accumulatedDep: Math.round((cost - bookValue) * 100) / 100, bookValue });
    }
  } else {
    // double-declining balance
    const rate = 2 / years;
    let bookValue = cost;
    let accDep = 0;
    for (let y = 1; y <= years; y++) {
      const dep = Math.max(0, Math.round(Math.min(bookValue * rate, bookValue - salvage) * 100) / 100);
      bookValue = Math.max(salvage, Math.round((bookValue - dep) * 100) / 100);
      accDep = Math.round((cost - bookValue) * 100) / 100;
      rows.push({ year: y, date: purchaseDate.add(y, "year").format("YYYY-MM-DD"), depreciation: dep, accumulatedDep: accDep, bookValue });
    }
  }
  return rows;
};

export const calcCurrentBookValue = (asset) => {
  const schedule = calcDepreciationSchedule(asset);
  const cost = parseFloat(asset.purchaseCost) || 0;
  const purchaseDate = asset.purchaseDate ? dayjs(asset.purchaseDate) : dayjs();
  const yearsElapsed = dayjs().diff(purchaseDate, "year");
  if (yearsElapsed <= 0) return cost;
  const lastRow = schedule[Math.min(yearsElapsed, schedule.length) - 1];
  return lastRow ? lastRow.bookValue : (schedule[schedule.length - 1]?.bookValue ?? 0);
};

// ── Assignment functions ──────────────────────────────────────────────────────
export function assignAsset(assetId, data) {
  _assets = _assets.map((a) => {
    if (a.id !== assetId) return a;
    const newEntry = { id: `ah-${Date.now()}`, employeeId: data.employeeId, employeeName: data.employeeName, assignedDate: data.assignedDate, returnDate: null, notes: data.notes || "", assignedBy: data.assignedBy || "HR Admin" };
    return {
      ...a,
      assignedToId: data.employeeId,
      assignedToName: data.employeeName,
      assignedDate: data.assignedDate,
      returnDate: null,
      status: "In use",
      assignmentHistory: [newEntry, ...(a.assignmentHistory || [])],
      updatedAt: dayjs().toISOString(),
    };
  });
}

export function returnAsset(assetId, returnDate, notes = "") {
  _assets = _assets.map((a) => {
    if (a.id !== assetId) return a;
    const history = (a.assignmentHistory || []).map((h, idx) =>
      idx === 0 && !h.returnDate ? { ...h, returnDate, returnNotes: notes } : h,
    );
    return { ...a, assignedToId: null, assignedToName: null, assignedDate: null, returnDate: null, status: "In storage", assignmentHistory: history, updatedAt: dayjs().toISOString() };
  });
}

// ── Maintenance functions ─────────────────────────────────────────────────────
export function addMaintenanceRecord(assetId, data) {
  _assets = _assets.map((a) => {
    if (a.id !== assetId) return a;
    const rec = { ...data, id: `mh-${Date.now()}` };
    const newStatus = data.type === "Breakdown" || data.status === "In Progress" ? "Maintenance" : a.status;
    return { ...a, maintenanceHistory: [rec, ...(a.maintenanceHistory || [])], status: newStatus, updatedAt: dayjs().toISOString() };
  });
}

export function updateMaintenanceRecord(assetId, recordId, data) {
  _assets = _assets.map((a) => {
    if (a.id !== assetId) return a;
    const history = (a.maintenanceHistory || []).map((r) => r.id === recordId ? { ...r, ...data } : r);
    return { ...a, maintenanceHistory: history, updatedAt: dayjs().toISOString() };
  });
}

// ── Insurance functions ───────────────────────────────────────────────────────
export function updateInsurance(assetId, insurance) {
  _assets = _assets.map((a) => a.id === assetId ? { ...a, insurance, updatedAt: dayjs().toISOString() } : a);
}

// ── Location functions ────────────────────────────────────────────────────────
export function transferAssetLocation(assetId, data) {
  _assets = _assets.map((a) => {
    if (a.id !== assetId) return a;
    const entry = { id: `lh-${Date.now()}`, location: data.location, date: data.date, notes: data.notes || "", movedBy: data.movedBy || "Admin" };
    return { ...a, location: data.location, locationHistory: [entry, ...(a.locationHistory || [])], updatedAt: dayjs().toISOString() };
  });
}

// ── Document functions ────────────────────────────────────────────────────────
export function addAssetDocument(assetId, doc) {
  _assets = _assets.map((a) => {
    if (a.id !== assetId) return a;
    const entry = { id: `doc-${Date.now()}`, uploadedAt: dayjs().toISOString(), ...doc };
    return { ...a, documents: [entry, ...(a.documents || [])], updatedAt: dayjs().toISOString() };
  });
}

export function removeAssetDocument(assetId, docId) {
  _assets = _assets.map((a) => {
    if (a.id !== assetId) return a;
    return { ...a, documents: (a.documents || []).filter((d) => d.id !== docId), updatedAt: dayjs().toISOString() };
  });
}

// ── Register-wide summary & alerts ────────────────────────────────────────────
export const getAssetSummary = () => {
  const byStatus = ASSET_STATUS_OPTIONS.reduce((acc, s) => {
    acc[s] = _assets.filter((a) => a.status === s).length;
    return acc;
  }, {});
  return {
    total: _assets.length,
    totalPurchaseCost: _assets.reduce((sum, a) => sum + (parseFloat(a.purchaseCost) || parseFloat(a.currentValue) || 0), 0),
    totalBookValue: _assets.reduce((sum, a) => sum + calcCurrentBookValue(a), 0),
    byStatus,
  };
};

export const getExpiringInsurance = (days = 60) =>
  _assets
    .filter((a) => a.status !== "Disposed" && a.insurance?.expiryDate)
    .map((a) => ({ asset: a, dueDate: a.insurance.expiryDate, daysLeft: dayjs(a.insurance.expiryDate).diff(dayjs(), "day") }))
    .filter((r) => r.daysLeft <= days)
    .sort((a, b) => a.daysLeft - b.daysLeft);

export const getExpiringWarranty = (days = 60) =>
  _assets
    .filter((a) => a.status !== "Disposed" && a.warrantyUntil)
    .map((a) => ({ asset: a, dueDate: a.warrantyUntil, daysLeft: dayjs(a.warrantyUntil).diff(dayjs(), "day") }))
    .filter((r) => r.daysLeft <= days)
    .sort((a, b) => a.daysLeft - b.daysLeft);

export const getDueMaintenance = (days = 30) =>
  _assets
    .filter((a) => a.status !== "Disposed" && (a.maintenanceHistory || [])[0]?.nextMaintenanceDate)
    .map((a) => ({ asset: a, dueDate: a.maintenanceHistory[0].nextMaintenanceDate, daysLeft: dayjs(a.maintenanceHistory[0].nextMaintenanceDate).diff(dayjs(), "day") }))
    .filter((r) => r.daysLeft <= days)
    .sort((a, b) => a.daysLeft - b.daysLeft);

export const getDistinctLocations = () => [...new Set(_assets.map((a) => a.location).filter(Boolean))];

export const getAssetCountInCategory = (categoryId) => _assets.filter((a) => a.categoryId === categoryId).length;

// ── Disposal functions ────────────────────────────────────────────────────────
export function disposeAsset(assetId, data) {
  _assets = _assets.map((a) => {
    if (a.id !== assetId) return a;
    const cost = parseFloat(a.purchaseCost) || parseFloat(a.currentValue) || 0;
    const bookValue = calcCurrentBookValue(a);
    const salePrice = parseFloat(data.salePrice) || 0;
    const gain = salePrice - bookValue;
    const accDep = cost - bookValue;

    const journalLines = [
      { account: "Accumulated Depreciation — " + categoryNameById(a.categoryId), dr: accDep, cr: 0 },
    ];
    if (salePrice > 0) journalLines.push({ account: "Cash / Proceeds", dr: salePrice, cr: 0 });
    if (gain < 0) journalLines.push({ account: "Loss on Disposal of Asset", dr: Math.abs(gain), cr: 0 });
    if (gain > 0) journalLines.push({ account: "Gain on Disposal of Asset", dr: 0, cr: gain });
    journalLines.push({ account: a.name + " (Cost)", dr: 0, cr: cost });

    const disposal = {
      date: data.date,
      method: data.method,
      salePrice,
      reason: data.reason,
      approvedBy: data.approvedBy || "Finance Manager",
      journalEntry: {
        date: data.date,
        lines: journalLines,
        notes: `Disposal of ${a.name} — ${a.assetTag}`,
      },
    };
    return { ...a, status: "Disposed", disposal, assignedToId: null, assignedToName: null, updatedAt: dayjs().toISOString() };
  });
}

// ── Bulk import ────────────────────────────────────────────────────────────
export function createAssetsBulk(rows) {
  const created = rows.map((row) => {
    const asset = {
      ...row,
      id: `as-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: dayjs().toISOString(),
      updatedAt: dayjs().toISOString(),
      assignmentHistory: [],
      maintenanceHistory: [],
      disposal: null,
      locationHistory: row.location
        ? [{ id: `lh-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, location: row.location, date: dayjs().format("YYYY-MM-DD"), notes: "Imported via bulk upload", movedBy: "Admin" }]
        : [],
      documents: [],
    };
    return asset;
  });
  _assets = [..._assets, ...created];
  return created;
}

export const categoryIdByCode = (code) =>
  _categories.find((c) => c.code?.toLowerCase() === String(code || "").toLowerCase())?.id ?? null;

// ── Asset requests (request-to-own workflow) ──────────────────────────────
export const REQUEST_STATUS_OPTIONS = ["Pending", "Approved", "Rejected", "Fulfilled"];
export const REQUEST_PRIORITY_OPTIONS = ["Low", "Normal", "High", "Urgent"];

let _requests = [
  {
    id: "req1",
    employeeId: activeEmps[2]?._id || null,
    employeeName: activeEmps[2]?.name || "—",
    categoryId: "ac1",
    justification: "Existing laptop is 5 years old and frequently overheats.",
    priority: "High",
    status: "Pending",
    requestedDate: "2026-07-10",
    decidedBy: null,
    decidedDate: null,
    decisionNotes: "",
    fulfilledAssetId: null,
    adminId: adminIdAt(0),
    merchantId: merchantIdFor(adminIdAt(0), 0),
  },
  {
    id: "req2",
    employeeId: activeEmps[1]?._id || null,
    employeeName: activeEmps[1]?.name || "—",
    categoryId: "ac2",
    justification: "Need a standing desk for back pain accommodation.",
    priority: "Normal",
    status: "Approved",
    requestedDate: "2026-06-20",
    decidedBy: "HR Admin",
    decidedDate: "2026-06-22",
    decisionNotes: "Approved — procurement in progress.",
    fulfilledAssetId: null,
    adminId: adminIdAt(1),
    merchantId: merchantIdFor(adminIdAt(1), 1),
  },
];

export const getAssetRequests = () => [..._requests];
export const getAssetRequestById = (id) => _requests.find((r) => r.id === id) || null;

export function createAssetRequest(data) {
  const newReq = {
    id: `req-${Date.now()}`,
    status: "Pending",
    decidedBy: null,
    decidedDate: null,
    decisionNotes: "",
    fulfilledAssetId: null,
    requestedDate: dayjs().format("YYYY-MM-DD"),
    ...data,
  };
  _requests = [newReq, ..._requests];
  return newReq.id;
}

export function decideAssetRequest(id, { status, decidedBy, decisionNotes }) {
  _requests = _requests.map((r) =>
    r.id === id ? { ...r, status, decidedBy: decidedBy || "Admin", decidedDate: dayjs().format("YYYY-MM-DD"), decisionNotes: decisionNotes || "" } : r,
  );
}

export function fulfillAssetRequest(id, assetId) {
  const req = _requests.find((r) => r.id === id);
  if (!req) return;
  assignAsset(assetId, { employeeId: req.employeeId, employeeName: req.employeeName, assignedDate: dayjs().format("YYYY-MM-DD"), notes: `Fulfilled request ${req.id}`, assignedBy: "Admin" });
  _requests = _requests.map((r) => (r.id === id ? { ...r, status: "Fulfilled", fulfilledAssetId: assetId } : r));
}

// ── Physical audits (stock-take) ──────────────────────────────────────────
export const AUDIT_RESULT_OPTIONS = ["Pending", "Verified", "Missing", "Damaged"];

let _audits = [];

export const getAudits = () => [..._audits];
export const getAuditById = (id) => _audits.find((a) => a.id === id) || null;
export const getActiveAudit = () => _audits.find((a) => a.status === "In Progress") || null;

export function startAssetAudit(startedBy = "Admin", scope = {}) {
  const activeList = _assets.filter((a) => a.status !== "Disposed");
  const session = {
    id: `aud-${Date.now()}`,
    startedAt: dayjs().toISOString(),
    startedBy,
    status: "In Progress",
    completedAt: null,
    adminId: scope.adminId ?? adminIdAt(_audits.length),
    merchantId: scope.merchantId ?? merchantIdFor(scope.adminId ?? adminIdAt(_audits.length), _audits.length),
    results: activeList.map((a) => ({ assetId: a.id, status: "Pending", notes: "", checkedAt: null })),
  };
  _audits = [session, ..._audits];
  return session.id;
}

export function recordAuditResult(sessionId, assetId, status, notes = "") {
  _audits = _audits.map((session) => {
    if (session.id !== sessionId) return session;
    return {
      ...session,
      results: session.results.map((r) => (r.assetId === assetId ? { ...r, status, notes, checkedAt: dayjs().toISOString() } : r)),
    };
  });
}

export function completeAssetAudit(sessionId) {
  _audits = _audits.map((session) => (session.id === sessionId ? { ...session, status: "Completed", completedAt: dayjs().toISOString() } : session));
}
