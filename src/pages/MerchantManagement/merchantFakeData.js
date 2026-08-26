let _merchantPayments = [];

const addMonths = (date, months) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split("T")[0];
};

const monthsForPlan = (plan) => (plan === "Yearly" ? 12 : 1);

// Same "extend from whichever is later — now or the current expiry" rule as
// the backend's extendExpiry, so early renewal never wastes remaining time.
const extendExpiry = (currentExpiry, months) => {
  const now = Date.now();
  const base = currentExpiry && new Date(currentExpiry).getTime() > now ? new Date(currentExpiry) : new Date();
  return addMonths(base, months);
};

const generateMerchants = () => {
  const categories = ["Retail", "F&B", "E-Commerce", "Healthcare", "Travel", "Education", "Real Estate", "Technology"];
  const names = [
    "Green Mart LLC",
    "Al-Baik Franchise",
    "Nile E-Shop",
    "Shifa Clinics",
    "TravelEase Agency",
    "EduSpark Institute",
    "Horizon Realty",
    "TechCore Solutions",
    "Pearl Boutique",
    "SkyLine Catering",
    "BlueWave Fashion",
    "QuickFix Auto",
  ];
  const methods = ["Bank Transfer", "Card", "Cash", "Online"];

  return names.map((name, i) => {
    // Indexes 10-11 ("BlueWave Fashion", "QuickFix Auto") are Super-Admin-direct
    // merchants — created directly by Super Admin with no parent Admin, to
    // exercise the "Merchant only" branch of the Admin↔Merchant scope filter.
    const isDirect = i >= 10;
    const adminId = isDirect ? null : `adm-${(i % 6) + 1}`;
    const plan = ["Monthly", "Yearly"][i % 2];
    const amount = plan === "Monthly" ? 200 : 2000;

    const billingInvoices = [
      { id: `inv-mer-${i}-1`, invoiceNo: `INV-MER-${3000 + i}`, dueDate: "2025-04-01", amount, plan, status: "Paid",    paidOn: "2025-03-31" },
      { id: `inv-mer-${i}-2`, invoiceNo: `INV-MER-${3100 + i}`, dueDate: "2025-03-01", amount, plan, status: "Paid",    paidOn: "2025-02-28" },
      { id: `inv-mer-${i}-3`, invoiceNo: `INV-MER-${3200 + i}`, dueDate: "2025-02-01", amount, plan, status: "Paid",    paidOn: "2025-01-30" },
      { id: `inv-mer-${i}-4`, invoiceNo: `INV-MER-${3300 + i}`, dueDate: "2025-05-01", amount, plan, status: i % 4 === 0 ? "Overdue" : "Pending", paidOn: null },
    ];

    const receivedPayments = [
      { id: `rp-mer-${i}-1`, receiptNo: `RCP-MER-${4000 + i}`, date: "2025-03-31", amount, method: methods[i % 4], reference: `TXN-M-${9000 + i}`, notes: "Subscription payment", status: "Confirmed" },
      { id: `rp-mer-${i}-2`, receiptNo: `RCP-MER-${4100 + i}`, date: "2025-02-28", amount, method: methods[(i + 1) % 4], reference: `TXN-M-${9100 + i}`, notes: "", status: "Confirmed" },
      { id: `rp-mer-${i}-3`, receiptNo: `RCP-MER-${4200 + i}`, date: "2025-01-30", amount, method: methods[(i + 2) % 4], reference: `TXN-M-${9200 + i}`, notes: "", status: i % 5 === 0 ? "Pending" : "Confirmed" },
    ];

    receivedPayments.forEach((p) => _merchantPayments.push({ ...p, merchantId: `mer-${i + 1}` }));

    // Indexes where i % 7 === 6 already carry status "Inactive" below — give
    // those an expiry date in the past too, so they demonstrate the
    // "inactive because payment lapsed" case rather than a manual deactivation.
    const isExpiredSeed = i % 7 === 6;
    const portalExpiryDate = isExpiredSeed ? addMonths(new Date(), -1) : addMonths(new Date(), plan === "Yearly" ? 10 : 1);
    const lastPaymentDate = receivedPayments[0]?.date || null;

    return {
      id: `mer-${i + 1}`,
      merchantCode: `MER-${String(i + 1).padStart(4, "0")}`,
      name,
      email: `${name.split(" ")[0].toLowerCase()}${i + 1}@merchant.com`,
      phone: `+966 5${String(20000000 + i * 123456).slice(-8)}`,
      businessCategory: categories[i % categories.length],
      adminId,
      adminName: isDirect ? null : `Admin ${(i % 6) + 1}`,
      country: ["Saudi Arabia", "UAE", "Jordan"][i % 3],
      city: ["Riyadh", "Dubai", "Amman", "Jeddah", "Abu Dhabi", "Aqaba"][i % 6],
      address: `${300 + i} Commercial District, Unit ${i + 1}`,
      taxNumber: `TAX-MER-${800000 + i}`,
      website: i % 3 === 0 ? `https://www.${name.split(" ")[0].toLowerCase()}.com` : "",
      status: i % 7 === 6 ? "Inactive" : "Active",
      createdAt: `2024-${String((i % 12) + 1).padStart(2, "0")}-${String((i * 5 + 1) % 28 + 1).padStart(2, "0")}`,
      lastLogin: `2025-0${(i % 4) + 1}-${String((i * 3 + 2) % 28 + 1).padStart(2, "0")}`,
      paymentPlan: plan,
      planAmount: amount,
      currency: "SAR",
      nextBillingDate: plan === "Monthly" ? `2025-0${(i % 11) + 2}-01` : `2026-01-01`,
      portalExpiryDate,
      lastPaymentDate,
      totalTransactions: 500 + i * 800,
      monthlyRevenue: 5000 + i * 3500,
      billingInvoices,
      receivedPayments,
      totalPaid: receivedPayments.filter((p) => p.status === "Confirmed").reduce((s, p) => s + p.amount, 0),
      totalDue: billingInvoices.filter((b) => b.status === "Pending" || b.status === "Overdue").reduce((s, b) => s + b.amount, 0),
    };
  });
};

export const FAKE_MERCHANTS = generateMerchants();

export function getMerchantReceivedPayments(merchantId) {
  return _merchantPayments.filter((p) => p.merchantId === merchantId);
}

export function addMerchantReceivedPayment(merchantId, payment) {
  const entry = {
    ...payment,
    id: `rp-mer-${Date.now()}`,
    receiptNo: `RCP-MER-${Date.now()}`,
    merchantId,
    status: "Confirmed",
  };
  _merchantPayments.push(entry);
  const merchant = FAKE_MERCHANTS.find((m) => m.id === merchantId);
  if (merchant) {
    merchant.receivedPayments = [...(merchant.receivedPayments || []), entry];
    merchant.totalPaid = (merchant.totalPaid || 0) + Number(payment.amount);

    // Mirrors the backend's recordPayment: extend the expiry, then
    // unconditionally reactivate — a payment clears an expiry-caused
    // Inactive status the same way it would in the real service.
    const months = monthsForPlan(merchant.paymentPlan);
    merchant.portalExpiryDate = extendExpiry(merchant.portalExpiryDate, months);
    merchant.lastPaymentDate = payment.date || new Date().toISOString().split("T")[0];
    if (merchant.status !== "Active") merchant.status = "Active";
  }
  return entry;
}

export const isMerchantExpired = (merchant) => {
  if (!merchant?.portalExpiryDate) return true;
  // Allowed through the end of the expiry date itself (UTC), not just
  // until midnight — matches the backend's isPaymentExpired.
  const end = new Date(merchant.portalExpiryDate);
  end.setUTCHours(23, 59, 59, 999);
  return Date.now() > end.getTime();
};

// ── Super-Admin-only lifecycle actions ────────────────────────────────────

export function linkMerchantToAdmin(id, adminId, adminsList) {
  const merchant = getMerchantById(id);
  if (!merchant || !adminId) return null;
  const oldAdminId = merchant.adminId;
  const admin = (adminsList || []).find((a) => a.id === adminId);
  if (!admin) return null;

  merchant.adminId = adminId;
  merchant.adminName = admin.name;

  if (oldAdminId !== adminId && adminsList) {
    const oldAdmin = adminsList.find((a) => a.id === oldAdminId);
    if (oldAdmin) oldAdmin.merchantCount = Math.max(0, (oldAdmin.merchantCount || 1) - 1);
    admin.merchantCount = (admin.merchantCount || 0) + 1;
  }
  return merchant;
}

export function unlinkMerchantFromAdmin(id, adminsList) {
  const merchant = getMerchantById(id);
  if (!merchant) return null;
  const oldAdminId = merchant.adminId;
  merchant.adminId = null;
  merchant.adminName = null;

  if (oldAdminId && adminsList) {
    const oldAdmin = adminsList.find((a) => a.id === oldAdminId);
    if (oldAdmin) oldAdmin.merchantCount = Math.max(0, (oldAdmin.merchantCount || 1) - 1);
  }
  return merchant;
}

// Unconditional Super-Admin override — works regardless of payment expiry in
// either direction, same contract as the backend's setStatus.
export function activateMerchant(id) {
  const merchant = getMerchantById(id);
  if (!merchant) return null;
  merchant.status = "Active";
  return merchant;
}

export function deactivateMerchant(id) {
  const merchant = getMerchantById(id);
  if (!merchant) return null;
  merchant.status = "Inactive";
  return merchant;
}

import { activeInactiveOptions, billingPaymentPlanOptions } from "global/constant";

export const MERCHANT_STATUS_OPTS = activeInactiveOptions;

export const MERCHANT_PAYMENT_PLAN_OPTS = billingPaymentPlanOptions;

export const BUSINESS_CATEGORIES = [
  { id: "Retail",      title: "Retail" },
  { id: "F&B",         title: "Food & Beverage" },
  { id: "E-Commerce",  title: "E-Commerce" },
  { id: "Healthcare",  title: "Healthcare" },
  { id: "Travel",      title: "Travel" },
  { id: "Education",   title: "Education" },
  { id: "Real Estate", title: "Real Estate" },
  { id: "Technology",  title: "Technology" },
  { id: "Other",       title: "Other" },
];

import { billingPaymentMethodOptions } from "global/constant";
export const PAYMENT_METHOD_OPTS = billingPaymentMethodOptions;

// ── Real CRUD (fake-data backed, no backend yet) ──────────────────────────

export const getMerchantById = (id) =>
  FAKE_MERCHANTS.find((m) => m.id === id || m.id === decodeURIComponent(id)) || null;

export function createMerchant(data, adminsList) {
  const id = `mer-${Date.now()}`;
  const linkedAdmin = data.adminId ? (adminsList || []).find((a) => a.id === data.adminId) : null;
  const merchant = {
    id,
    merchantCode: data.merchantCode || `MER-${String(FAKE_MERCHANTS.length + 1).padStart(4, "0")}`,
    name: data.name,
    email: data.email,
    phone: data.phone || "",
    businessCategory: data.businessCategory || "Other",
    adminId: data.adminId || null,
    adminName: linkedAdmin?.name || null,
    country: data.country || "",
    city: data.city || "",
    address: data.address || "",
    taxNumber: data.taxNumber || "",
    website: data.website || "",
    status: data.status || "Active",
    createdAt: new Date().toISOString().split("T")[0],
    lastLogin: null,
    paymentPlan: data.paymentPlan || "Monthly",
    planAmount: data.planAmount || 0,
    currency: "SAR",
    nextBillingDate: "",
    portalExpiryDate: null,
    lastPaymentDate: null,
    totalTransactions: 0,
    monthlyRevenue: 0,
    billingInvoices: [],
    receivedPayments: [],
    totalPaid: 0,
    totalDue: 0,
    mustChangePassword: true,
  };
  FAKE_MERCHANTS.unshift(merchant);
  if (linkedAdmin) linkedAdmin.merchantCount = (linkedAdmin.merchantCount || 0) + 1;
  return id;
}

export function updateMerchant(id, data, adminsList) {
  const merchant = getMerchantById(id);
  if (!merchant) return;
  const oldAdminId = merchant.adminId;
  const newAdminId = data.adminId || null;
  const linkedAdmin = newAdminId ? (adminsList || []).find((a) => a.id === newAdminId) : null;

  Object.assign(merchant, {
    merchantCode: data.merchantCode ?? merchant.merchantCode,
    name: data.name ?? merchant.name,
    email: data.email ?? merchant.email,
    phone: data.phone ?? merchant.phone,
    businessCategory: data.businessCategory ?? merchant.businessCategory,
    country: data.country ?? merchant.country,
    city: data.city ?? merchant.city,
    address: data.address ?? merchant.address,
    taxNumber: data.taxNumber ?? merchant.taxNumber,
    website: data.website ?? merchant.website,
    status: data.status ?? merchant.status,
    paymentPlan: data.paymentPlan ?? merchant.paymentPlan,
    planAmount: data.planAmount ?? merchant.planAmount,
    adminId: newAdminId,
    adminName: linkedAdmin?.name || null,
  });

  // Keep each admin's merchantCount in sync when re-parented.
  if (oldAdminId !== newAdminId && adminsList) {
    const oldAdmin = adminsList.find((a) => a.id === oldAdminId);
    if (oldAdmin) oldAdmin.merchantCount = Math.max(0, (oldAdmin.merchantCount || 1) - 1);
    if (linkedAdmin) linkedAdmin.merchantCount = (linkedAdmin.merchantCount || 0) + 1;
  }
}

export function deleteMerchant(id, adminsList) {
  const merchant = getMerchantById(id);
  const idx = FAKE_MERCHANTS.findIndex((m) => m.id === id);
  if (idx !== -1) FAKE_MERCHANTS.splice(idx, 1);
  if (merchant?.adminId && adminsList) {
    const admin = adminsList.find((a) => a.id === merchant.adminId);
    if (admin) admin.merchantCount = Math.max(0, (admin.merchantCount || 1) - 1);
  }
  return { ok: true };
}
