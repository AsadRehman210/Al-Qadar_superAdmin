let _adminPayments = [];

const generateAdmins = () => {
  const names = [
    "Abdullah Al-Rashidi",
    "Sara Khan",
    "Mohammed Al-Quraishi",
    "Nadia Hussain",
    "Omar Al-Farouq",
    "Fatima Malik",
  ];

  const methods = ["Bank Transfer", "Card", "Cash", "Online"];

  return names.map((name, i) => {
    const id = `adm-${i + 1}`;
    const plan = ["Monthly", "Yearly"][i % 2];
    const amount = plan === "Monthly" ? 500 : 5000;

    const billingInvoices = [
      { id: `inv-${id}-1`, invoiceNo: `INV-ADM-${1000 + i}`, dueDate: "2025-04-01", amount, plan, status: "Paid",    paidOn: "2025-03-31" },
      { id: `inv-${id}-2`, invoiceNo: `INV-ADM-${1100 + i}`, dueDate: "2025-03-01", amount, plan, status: "Paid",    paidOn: "2025-02-28" },
      { id: `inv-${id}-3`, invoiceNo: `INV-ADM-${1200 + i}`, dueDate: "2025-02-01", amount, plan, status: "Paid",    paidOn: "2025-01-30" },
      { id: `inv-${id}-4`, invoiceNo: `INV-ADM-${1300 + i}`, dueDate: "2025-05-01", amount, plan, status: i % 3 === 0 ? "Overdue" : "Pending", paidOn: null },
    ];

    const receivedPayments = [
      { id: `rp-${id}-1`, receiptNo: `RCP-ADM-${2000 + i}`, date: "2025-03-31", amount, method: methods[i % 4], reference: `TXN-${8000 + i}`, notes: "Monthly subscription payment", status: "Confirmed" },
      { id: `rp-${id}-2`, receiptNo: `RCP-ADM-${2100 + i}`, date: "2025-02-28", amount, method: methods[(i + 1) % 4], reference: `TXN-${8100 + i}`, notes: "", status: "Confirmed" },
      { id: `rp-${id}-3`, receiptNo: `RCP-ADM-${2200 + i}`, date: "2025-01-30", amount, method: methods[(i + 2) % 4], reference: `TXN-${8200 + i}`, notes: "", status: "Confirmed" },
    ];

    receivedPayments.forEach((p) => _adminPayments.push({ ...p, adminId: id }));

    return {
      id,
      adminCode: `ADM-${String(i + 1).padStart(4, "0")}`,
      name,
      email: `${name.split(" ")[0].toLowerCase()}${i + 1}@adminportal.com`,
      phone: `+966 5${String(10000000 + i * 111111).slice(-8)}`,
      status: i % 5 === 4 ? "Inactive" : "Active",
      role: i === 0 ? "Super Admin" : "Admin",
      companyName: `Company ${i + 1} Ltd.`,
      country: ["Saudi Arabia", "UAE", "Jordan", "Bahrain", "Kuwait", "Oman"][i % 6],
      city: ["Riyadh", "Dubai", "Amman", "Manama", "Kuwait City", "Muscat"][i % 6],
      address: `${100 + i} Business Park, Block ${i + 1}`,
      createdAt: `2024-0${(i % 9) + 1}-${String((i * 3 + 1) % 28 + 1).padStart(2, "0")}`,
      lastLogin: `2025-0${(i % 4) + 1}-${String((i * 7 + 5) % 28 + 1).padStart(2, "0")}`,
      paymentPlan: plan,
      planAmount: amount,
      currency: "SAR",
      nextBillingDate: plan === "Monthly" ? `2025-0${(i % 11) + 2}-01` : `2026-01-01`,
      activeDate: `${String((i * 3 + 5) % 28 + 1).padStart(2, "0")}-${String(
        (i % 11) + 1,
      ).padStart(2, "0")}-2024`,
      merchantCount: i + 1,
      billingInvoices,
      receivedPayments,
      totalPaid: receivedPayments.reduce((s, p) => s + p.amount, 0),
      totalDue: billingInvoices.filter((b) => b.status === "Pending" || b.status === "Overdue").reduce((s, b) => s + b.amount, 0),
    };
  });
};

export const FAKE_ADMINS = generateAdmins();

export function getAdminReceivedPayments(adminId) {
  return _adminPayments.filter((p) => p.adminId === adminId);
}

export function addAdminReceivedPayment(adminId, payment) {
  const entry = {
    ...payment,
    id: `rp-adm-${Date.now()}`,
    receiptNo: `RCP-ADM-${Date.now()}`,
    adminId,
    status: "Confirmed",
  };
  _adminPayments.push(entry);
  const admin = FAKE_ADMINS.find((a) => a.id === adminId);
  if (admin) {
    admin.receivedPayments = [...(admin.receivedPayments || []), entry];
    admin.totalPaid = (admin.totalPaid || 0) + Number(payment.amount);
  }
  return entry;
}

import { billingPaymentPlanOptions, activeInactiveSuspendedOptions } from "global/constant";

export const PAYMENT_PLAN_OPTS = billingPaymentPlanOptions;

export const ADMIN_STATUS_OPTS = activeInactiveSuspendedOptions;

export const ADMIN_ROLE_OPTS = [
  { id: "Admin",       title: "Admin" },
  { id: "Super Admin", title: "Super Admin" },
];

import { billingPaymentMethodOptions } from "global/constant";
export const PAYMENT_METHOD_OPTS = billingPaymentMethodOptions;

// ── Real CRUD (fake-data backed, no backend yet) ──────────────────────────

export const getAdminById = (id) =>
  FAKE_ADMINS.find((a) => a.id === id || a.id === decodeURIComponent(id)) || null;

/** Creates an Admin with a system-generated temp password (never typed by the creator). */
export function createAdmin(data) {
  const id = `adm-${Date.now()}`;
  const admin = {
    id,
    adminCode: data.adminCode || `ADM-${String(FAKE_ADMINS.length + 1).padStart(4, "0")}`,
    name: data.name,
    email: data.email,
    phone: data.phone || "",
    status: data.status || "Active",
    role: data.role || "Admin",
    companyName: data.companyName || "",
    country: data.country || "",
    city: data.city || "",
    address: data.address || "",
    activeDate: data.activeDate || "",
    createdAt: new Date().toISOString().split("T")[0],
    lastLogin: null,
    paymentPlan: data.paymentPlan || "Monthly",
    planAmount: data.planAmount || 0,
    currency: "SAR",
    nextBillingDate: "",
    merchantCount: 0,
    billingInvoices: [],
    receivedPayments: [],
    totalPaid: 0,
    totalDue: 0,
    mustChangePassword: true,
  };
  FAKE_ADMINS.unshift(admin);
  return id;
}

export function updateAdmin(id, data) {
  const admin = getAdminById(id);
  if (!admin) return;
  Object.assign(admin, {
    adminCode: data.adminCode ?? admin.adminCode,
    name: data.name ?? admin.name,
    email: data.email ?? admin.email,
    phone: data.phone ?? admin.phone,
    status: data.status ?? admin.status,
    role: data.role ?? admin.role,
    companyName: data.companyName ?? admin.companyName,
    country: data.country ?? admin.country,
    city: data.city ?? admin.city,
    address: data.address ?? admin.address,
    activeDate: data.activeDate ?? admin.activeDate,
    paymentPlan: data.paymentPlan ?? admin.paymentPlan,
    planAmount: data.planAmount ?? admin.planAmount,
  });
}

/**
 * Deletes an Admin. Blocked (returns an error reason) if the admin still
 * manages any Merchant — the caller must reassign or remove those first.
 */
export function deleteAdmin(id, merchantsList) {
  const linkedCount = (merchantsList || []).filter((m) => m.adminId === id).length;
  if (linkedCount > 0) {
    return { ok: false, linkedCount };
  }
  const idx = FAKE_ADMINS.findIndex((a) => a.id === id);
  if (idx !== -1) FAKE_ADMINS.splice(idx, 1);
  return { ok: true };
}
