import dayjs from "dayjs";

/** ─── Chart of Accounts ─────────────────────────────────────────────────────
 *  Extended with:
 *   parentId  — null = root account; otherwise references another account's id
 *   subType   — current_asset | fixed_asset | current_liability | long_term_liability |
 *               retained_earnings | other_equity | operating_revenue | other_revenue |
 *               cogs | operating_expense | tax_expense | vat_payable | vat_receivable
 */
export const FAKE_COA_ACCOUNTS = [
  /* ── Assets ──────────────────────────────────────────── */
  { id: "coa1",  code: "1000", name: "Current Assets",         type: "Asset",     subType: "current_asset",     parentId: null,   status: "Active" },
  { id: "coa2",  code: "1010", name: "Cash on Hand",           type: "Asset",     subType: "current_asset",     parentId: "coa1", status: "Active" },
  { id: "coa3",  code: "1020", name: "Bank — Main",            type: "Asset",     subType: "current_asset",     parentId: "coa1", status: "Active" },
  { id: "coa4",  code: "1030", name: "Accounts Receivable",    type: "Asset",     subType: "current_asset",     parentId: "coa1", status: "Active" },
  { id: "coa5",  code: "1040", name: "VAT Receivable",         type: "Asset",     subType: "vat_receivable",    parentId: "coa1", status: "Active" },
  { id: "coa6",  code: "1050", name: "Prepaid Expenses",       type: "Asset",     subType: "current_asset",     parentId: "coa1", status: "Active" },
  { id: "coa7",  code: "1500", name: "Fixed Assets",           type: "Asset",     subType: "fixed_asset",       parentId: null,   status: "Active" },
  { id: "coa8",  code: "1510", name: "Property & Equipment",   type: "Asset",     subType: "fixed_asset",       parentId: "coa7", status: "Active" },
  { id: "coa9",  code: "1520", name: "Accumulated Depreciation",type:"Asset",     subType: "fixed_asset",       parentId: "coa7", status: "Active" },

  /* ── Liabilities ─────────────────────────────────────── */
  { id: "coa10", code: "2000", name: "Current Liabilities",    type: "Liability", subType: "current_liability", parentId: null,   status: "Active" },
  { id: "coa11", code: "2010", name: "Accounts Payable",       type: "Liability", subType: "current_liability", parentId: "coa10",status: "Active" },
  { id: "coa12", code: "2020", name: "VAT Payable",            type: "Liability", subType: "vat_payable",       parentId: "coa10",status: "Active" },
  { id: "coa13", code: "2030", name: "Salaries Payable",       type: "Liability", subType: "current_liability", parentId: "coa10",status: "Active" },
  { id: "coa14", code: "2500", name: "Long-Term Liabilities",  type: "Liability", subType: "long_term_liability",parentId: null,  status: "Active" },
  { id: "coa15", code: "2510", name: "Bank Loan",              type: "Liability", subType: "long_term_liability",parentId:"coa14",status: "Active" },

  /* ── Equity ──────────────────────────────────────────── */
  { id: "coa16", code: "3000", name: "Owner's Equity",         type: "Equity",    subType: "retained_earnings", parentId: null,   status: "Active" },
  { id: "coa17", code: "3010", name: "Retained Earnings",      type: "Equity",    subType: "retained_earnings", parentId: "coa16",status: "Active" },
  { id: "coa18", code: "3020", name: "Common Stock",           type: "Equity",    subType: "other_equity",      parentId: "coa16",status: "Active" },

  /* ── Revenue ─────────────────────────────────────────── */
  { id: "coa19", code: "4000", name: "Revenue",                type: "Revenue",   subType: "operating_revenue", parentId: null,   status: "Active" },
  { id: "coa20", code: "4010", name: "Sales Revenue",          type: "Revenue",   subType: "operating_revenue", parentId: "coa19",status: "Active" },
  { id: "coa21", code: "4020", name: "Service Revenue",        type: "Revenue",   subType: "operating_revenue", parentId: "coa19",status: "Active" },
  { id: "coa22", code: "4500", name: "Other Income",           type: "Revenue",   subType: "other_revenue",     parentId: null,   status: "Active" },

  /* ── Expenses ────────────────────────────────────────── */
  { id: "coa23", code: "5000", name: "Cost of Goods Sold",     type: "Expense",   subType: "cogs",              parentId: null,   status: "Active" },
  { id: "coa24", code: "6000", name: "Operating Expenses",     type: "Expense",   subType: "operating_expense", parentId: null,   status: "Active" },
  { id: "coa25", code: "6010", name: "Salaries Expense",       type: "Expense",   subType: "operating_expense", parentId: "coa24",status: "Active" },
  { id: "coa26", code: "6020", name: "Rent Expense",           type: "Expense",   subType: "operating_expense", parentId: "coa24",status: "Active" },
  { id: "coa27", code: "6030", name: "Utilities Expense",      type: "Expense",   subType: "operating_expense", parentId: "coa24",status: "Active" },
  { id: "coa28", code: "6040", name: "Depreciation Expense",   type: "Expense",   subType: "operating_expense", parentId: "coa24",status: "Active" },
  { id: "coa29", code: "6050", name: "Travel Expense",         type: "Expense",   subType: "operating_expense", parentId: "coa24",status: "Active" },
  { id: "coa30", code: "7000", name: "Tax Expense",            type: "Expense",   subType: "tax_expense",       parentId: null,   status: "Active" },
];

export const accountLabel = (id) => {
  const a = FAKE_COA_ACCOUNTS.find((x) => x.id === id);
  return a ? `${a.code} — ${a.name}` : "—";
};

/** Returns COA rows as a flat tree (children indented by parentId depth) */
export function getCOATree() {
  const roots = FAKE_COA_ACCOUNTS.filter((a) => !a.parentId);
  const childrenOf = (parentId) => FAKE_COA_ACCOUNTS.filter((a) => a.parentId === parentId);
  const flatten = (nodes, depth = 0) => {
    const result = [];
    for (const node of nodes) {
      result.push({ ...node, depth });
      result.push(...flatten(childrenOf(node.id), depth + 1));
    }
    return result;
  };
  return flatten(roots);
}

/** ─── Mutable Ledger ───────────────────────────────────────────────────────── */
let _ledgerLines = [
  { id: "ll1", date: "2025-03-28", accountId: "coa4",  debit: 1500, credit: 0,    ref: "INV-S-1042", source: "Sales invoice",    currency: "SAR", adminId: "adm-1" },
  { id: "ll2", date: "2025-03-28", accountId: "coa20", debit: 0,    credit: 1500, ref: "INV-S-1042", source: "Sales invoice",    currency: "SAR", adminId: "adm-1" },
  { id: "ll3", date: "2025-03-27", accountId: "coa11", debit: 0,    credit: 800,  ref: "PINV-221",   source: "Purchase invoice", currency: "SAR", adminId: "adm-2" },
  { id: "ll4", date: "2025-03-27", accountId: "coa3",  debit: 800,  credit: 0,    ref: "PINV-221",   source: "Purchase invoice", currency: "SAR", adminId: "adm-2" },
  { id: "ll5", date: "2025-03-20", accountId: "coa27", debit: 450,  credit: 0,    ref: "EXP-001",    source: "Expense",          currency: "SAR", adminId: "adm-3" },
  { id: "ll6", date: "2025-03-20", accountId: "coa3",  debit: 0,    credit: 450,  ref: "EXP-001",    source: "Expense",          currency: "SAR", adminId: "adm-3" },
];

export const FAKE_LEDGER_LINES = _ledgerLines; // legacy compatibility alias

export function getLedgerLines() {
  return _ledgerLines.slice().sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Auto-post a double-entry pair to the ledger.
 * @param {{ debitAccountId:string, creditAccountId:string, amount:number, ref:string, source:string, date?:string }} entry
 */
export function autoPostJournal({ debitAccountId, creditAccountId, amount, ref, source, date }) {
  const d = date || dayjs().format("YYYY-MM-DD");
  const base = `llx${Date.now()}`;
  _ledgerLines.push(
    { id: `${base}d`, date: d, accountId: debitAccountId,  debit: Number(amount), credit: 0,             ref, source, currency: "SAR", adminId: "adm-1" },
    { id: `${base}c`, date: d, accountId: creditAccountId, debit: 0,             credit: Number(amount), ref, source, currency: "SAR", adminId: "adm-1" },
  );
}

/** ─── Manual Journal Entries ─────────────────────────────────────────────── */
let _journals = [
  { id: "je1", journalNo: "JE-2025-014", date: "2025-03-25", memo: "Month-end accrual — utilities", status: "Posted",
    lines: [{ accountId: "coa27", debit: 450, credit: 0 }, { accountId: "coa11", debit: 0, credit: 450 }] },
  { id: "je2", journalNo: "JE-2025-015", date: "2025-03-26", memo: "Reclass prepaid insurance", status: "Draft",
    lines: [{ accountId: "coa6", debit: 200, credit: 0 }, { accountId: "coa3", debit: 0, credit: 200 }] },
];

export const FAKE_JOURNALS = _journals; // legacy alias

export function getJournals() { return _journals.slice(); }
export function addJournal(je) {
  const entry = { ...je, id: `je${Date.now()}` };
  _journals.push(entry);
  if (entry.status === "Posted") {
    entry.lines.forEach((l) => {
      autoPostJournal({ debitAccountId: l.accountId, creditAccountId: "coa3", amount: l.debit || l.credit, ref: entry.journalNo, source: "Journal" });
    });
  }
  return entry.id;
}
export function updateJournal(id, patch) {
  _journals = _journals.map((j) => (j.id === id ? { ...j, ...patch } : j));
}

/** ─── AR / AP ───────────────────────────────────────────────────────────── */
export const FAKE_AR = [
  { id: "ar1", customerName: "Al Noor Trading",  invoiceRef: "INV-S-1042", dueDate: "2025-04-15", balanceDue: 1500,   currency: "SAR" },
  { id: "ar2", customerName: "Gulf Motors LLC",   invoiceRef: "INV-S-1038", dueDate: "2025-04-01", balanceDue: 4200.5, currency: "SAR" },
  { id: "ar3", customerName: "Tech Solutions LLC",invoiceRef: "INV-S-1050", dueDate: "2025-05-01", balanceDue: 8750,   currency: "SAR" },
];

export const FAKE_AP = [
  { id: "ap1", supplierName: "Office Supplies Co.", billRef: "PINV-221", dueDate: "2025-04-10", balanceDue: 800,  currency: "SAR" },
  { id: "ap2", supplierName: "Logistics Partner",   billRef: "PINV-218", dueDate: "2025-03-30", balanceDue: 2150, currency: "SAR" },
  { id: "ap3", supplierName: "Gulf Parts Supply",   billRef: "PINV-230", dueDate: "2025-05-15", balanceDue: 5400, currency: "SAR" },
];

/** ─── Expenses ───────────────────────────────────────────────────────────── */
export let FAKE_FINANCE_EXPENSES = [
  { id: "fe1", date: "2025-03-20", category: "Utilities",  description: "Electricity — March",         amount: 450,  currency: "SAR", accountId: "coa27" },
  { id: "fe2", date: "2025-03-22", category: "Travel",     description: "Client visit mileage",        amount: 120,  currency: "SAR", accountId: "coa29" },
  { id: "fe3", date: "2025-03-25", category: "Rent",       description: "Office rent — April",         amount: 3500, currency: "SAR", accountId: "coa26" },
  { id: "fe4", date: "2025-04-01", category: "Salaries",   description: "Staff salaries — March",      amount: 28000,currency: "SAR", accountId: "coa25" },
];

/** ─── Income ─────────────────────────────────────────────────────────────── */
export let FAKE_INCOME = [
  { id: "inc1", date: "2025-03-28", source: "Service fees",  description: "Consulting — Phase 1",   amount: 5000,  currency: "SAR", accountId: "coa21" },
  { id: "inc2", date: "2025-03-27", source: "Product sales", description: "Wholesale batch",         amount: 8900,  currency: "SAR", accountId: "coa20" },
  { id: "inc3", date: "2025-04-05", source: "Service fees",  description: "IT support contract",     amount: 3200,  currency: "SAR", accountId: "coa21" },
];

/** ─── Finance Invoices ────────────────────────────────────────────────────── */
export const FAKE_FIN_INVOICES = [
  { id: "fi1", type: "Sales",    number: "INV-S-1042", party: "Al Noor Trading",    date: "2025-03-28", total: 1500, status: "Unpaid",  currency: "SAR" },
  { id: "fi2", type: "Purchase", number: "PINV-221",   party: "Office Supplies Co.",date: "2025-03-27", total: 800,  status: "Partial", currency: "SAR" },
  { id: "fi3", type: "Sales",    number: "INV-S-1050", party: "Tech Solutions LLC", date: "2025-04-02", total: 8750, status: "Unpaid",  currency: "SAR" },
];

/** ─── Payments ───────────────────────────────────────────────────────────── */
export const FAKE_PAYMENTS = [
  { id: "pay1", date: "2025-03-28", method: "Bank transfer", party: "Al Noor Trading", amount: 500,  ref: "PAY-8891", allocation: "INV-S-1042", currency: "SAR" },
  { id: "pay2", date: "2025-03-27", method: "Cash",          party: "Walk-in",         amount: 200,  ref: "PAY-8890", allocation: "—",          currency: "SAR" },
  { id: "pay3", date: "2025-04-01", method: "Bank transfer", party: "Gulf Parts Supply",amount: 2000, ref: "PAY-8910", allocation: "PINV-218",   currency: "SAR" },
];

/** ─── Bank Accounts ──────────────────────────────────────────────────────── */
export const FAKE_BANK_ACCOUNTS = [
  { id: "ba1", name: "Main operating account", bankName: "Al Rajhi", iban: "SA03 8000 0000 6080 1016 7519", currency: "SAR", balance: 128450.75, type: "Bank" },
  { id: "ba2", name: "Petty cash",             bankName: "—",        iban: "—",                             currency: "SAR", balance: 3500,      type: "Cash" },
];

/** @typedef {'deposit' | 'withdrawal' | 'bank_charge'} BankTxType */
export const FAKE_BANK_TRANSACTIONS = [
  { id: "btx1", bankAccountId: "ba1", date: "2025-02-01", type: "deposit",     amount: 45000,   description: "Branch cash deposit",              paymentMethod: "cash",     chequeNumber: "", reference: "CD-250201" },
  { id: "btx2", bankAccountId: "ba1", date: "2025-02-10", type: "deposit",     amount: 18750.5, description: "Cheque deposit — Al Noor Trading",  paymentMethod: "cheque",   chequeNumber: "CHQ-884421", reference: "CHQ-DEP-0210" },
  { id: "btx3", bankAccountId: "ba1", date: "2025-02-15", type: "bank_charge", amount: 35,      description: "Monthly account maintenance fee",   paymentMethod: "",         chequeNumber: "", reference: "FEE-FEB" },
  { id: "btx4", bankAccountId: "ba1", date: "2025-02-20", type: "withdrawal",  amount: 5000,    description: "ATM withdrawal",                    paymentMethod: "cash",     chequeNumber: "", reference: "WD-8821" },
  { id: "btx5", bankAccountId: "ba1", date: "2025-03-01", type: "deposit",     amount: 22000,   description: "Transfer in — operating float",     paymentMethod: "transfer", chequeNumber: "", reference: "TRF-IN-301" },
  { id: "btx6", bankAccountId: "ba1", date: "2025-03-05", type: "bank_charge", amount: 12.25,   description: "SWIFT / transfer fee",              paymentMethod: "",         chequeNumber: "", reference: "FEE-SWIFT" },
  { id: "btx7", bankAccountId: "ba2", date: "2025-02-28", type: "deposit",     amount: 2000,    description: "Cash top-up from main safe",        paymentMethod: "cash",     chequeNumber: "", reference: "PC-0228" },
  { id: "btx8", bankAccountId: "ba2", date: "2025-03-02", type: "withdrawal",  amount: 500,     description: "Office supplies — petty cash",      paymentMethod: "cash",     chequeNumber: "", reference: "PC-OUT-01" },
];

let _bankTx = FAKE_BANK_TRANSACTIONS.map((t) => ({ ...t }));

function applyBalanceDelta(accountId, type, amount, reverse = false) {
  const acc = FAKE_BANK_ACCOUNTS.find((a) => a.id === accountId);
  if (!acc) return;
  const sign = type === "deposit" ? 1 : -1;
  acc.balance += (reverse ? -1 : 1) * sign * Number(amount);
}

export function getBankTransactionsWithRunning(bankAccountId) {
  const account = FAKE_BANK_ACCOUNTS.find((a) => a.id === bankAccountId);
  const txs = _bankTx.filter((t) => t.bankAccountId === bankAccountId)
    .sort((a, b) => new Date(a.date) - new Date(b.date) || String(a.id).localeCompare(String(b.id)));
  if (!account || txs.length === 0) return [];
  const net = txs.reduce((sum, t) => sum + (t.type === "deposit" ? 1 : -1) * t.amount, 0);
  let running = account.balance - net;
  return txs.map((t) => {
    running += (t.type === "deposit" ? 1 : -1) * t.amount;
    return { ...t, runningBalance: running };
  });
}

export function addBankTransaction(row) {
  const id = row.id || `btx${Date.now()}`;
  _bankTx.push({ ...row, id, amount: Number(row.amount), chequeNumber: row.chequeNumber || "", reference: row.reference || "", paymentMethod: row.paymentMethod || "" });
  applyBalanceDelta(row.bankAccountId, row.type, row.amount, false);
  return id;
}

export function updateBankTransaction(id, patch) {
  const idx = _bankTx.findIndex((t) => t.id === id);
  if (idx === -1) return false;
  const old = _bankTx[idx];
  applyBalanceDelta(old.bankAccountId, old.type, old.amount, true);
  const next = { ...old, ...patch, amount: patch.amount != null ? Number(patch.amount) : old.amount, bankAccountId: patch.bankAccountId || old.bankAccountId, type: patch.type || old.type };
  _bankTx[idx] = next;
  applyBalanceDelta(next.bankAccountId, next.type, next.amount, false);
  return true;
}

export function findBankTransactionById(id) { return _bankTx.find((t) => t.id === id); }

/** ─── Bank Reconciliation ───────────────────────────────────────────────── */
export let _reconciliationItems = [
  { id: "rec1", bankAccountId: "ba1", date: "2025-03-28", description: "Customer payment INV-S-1042", bankAmount: 500,    bookAmount: 500,    matched: true,  reference: "PAY-8891" },
  { id: "rec2", bankAccountId: "ba1", date: "2025-03-30", description: "SWIFT fee charged by bank",   bankAmount: 25,     bookAmount: 0,      matched: false, reference: "BANK-FEE" },
  { id: "rec3", bankAccountId: "ba1", date: "2025-04-01", description: "Salary transfer",             bankAmount: 28000,  bookAmount: 28000,  matched: true,  reference: "SAL-APR" },
  { id: "rec4", bankAccountId: "ba1", date: "2025-04-02", description: "Supplier payment PINV-218",   bankAmount: 2150,   bookAmount: 2000,   matched: false, reference: "PAY-AP-218" },
];

export function getReconciliationItems(bankAccountId) {
  return _reconciliationItems.filter((r) => r.bankAccountId === bankAccountId);
}
export function markReconciled(id, matched) {
  _reconciliationItems = _reconciliationItems.map((r) => r.id === id ? { ...r, matched } : r);
}

/** ─── VAT / Tax Rates ───────────────────────────────────────────────────── */
export let FAKE_VAT_RATES = [
  { id: "vat1", name: "Standard Rate",   code: "SR",  rate: 15, isDefault: true,  status: "Active", description: "Standard VAT as per KSA regulations" },
  { id: "vat2", name: "Zero Rate",       code: "ZR",  rate: 0,  isDefault: false, status: "Active", description: "Zero-rated supplies" },
  { id: "vat3", name: "Exempt",          code: "EX",  rate: 0,  isDefault: false, status: "Active", description: "VAT exempt transactions" },
  { id: "vat4", name: "Reverse Charge",  code: "RC",  rate: 15, isDefault: false, status: "Active", description: "Reverse charge mechanism" },
];

export let FAKE_VAT_RETURNS = [
  { id: "vr1", period: "Q1 2025", startDate: "2025-01-01", endDate: "2025-03-31", status: "Filed",
    outputVat: 4875, inputVat: 1350, netVat: 3525, totalSales: 32500, totalPurchases: 9000 },
  { id: "vr2", period: "Q4 2024", startDate: "2024-10-01", endDate: "2024-12-31", status: "Filed",
    outputVat: 3900, inputVat: 900,  netVat: 3000, totalSales: 26000, totalPurchases: 6000 },
];

export function addVatReturn(vr) {
  const entry = { ...vr, id: `vr${Date.now()}` };
  FAKE_VAT_RETURNS = [...FAKE_VAT_RETURNS, entry];
  return entry.id;
}

/** ─── Budget vs Actual ──────────────────────────────────────────────────── */
export const FAKE_BUDGETS = [
  { id: "bud1", year: 2025, name: "Annual Budget 2025", status: "Active",
    items: [
      { accountId: "coa20", accountName: "Sales Revenue",     type: "Revenue", budget: 500000, jan: 38000, feb: 40000, mar: 45000, apr: 42000, may: 0, jun: 0, jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0 },
      { accountId: "coa21", accountName: "Service Revenue",   type: "Revenue", budget: 120000, jan: 8000,  feb: 9000,  mar: 10000, apr: 9500,  may: 0, jun: 0, jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0 },
      { accountId: "coa25", accountName: "Salaries Expense",  type: "Expense", budget: 336000, jan: 28000, feb: 28000, mar: 28000, apr: 28000, may: 0, jun: 0, jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0 },
      { accountId: "coa26", accountName: "Rent Expense",      type: "Expense", budget: 42000,  jan: 3500,  feb: 3500,  mar: 3500,  apr: 3500,  may: 0, jun: 0, jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0 },
      { accountId: "coa27", accountName: "Utilities Expense", type: "Expense", budget: 9600,   jan: 750,   feb: 780,   mar: 820,   apr: 800,   may: 0, jun: 0, jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0 },
    ]
  },
];

export const FAKE_ACTUALS = {
  2025: {
    coa20: { jan: 35000, feb: 38900, mar: 45000, apr: 40200 },
    coa21: { jan: 7500,  feb: 8800,  mar: 9200,  apr: 8700  },
    coa25: { jan: 28000, feb: 28000, mar: 28000, apr: 28000 },
    coa26: { jan: 3500,  feb: 3500,  mar: 3500,  apr: 3500  },
    coa27: { jan: 820,   feb: 850,   mar: 890,   apr: 830   },
  },
};

/** ─── Reports (static + computed) ──────────────────────────────────────── */
export const FAKE_REPORTS = {
  trialBalance: [
    { accountId: "coa2",  name: "Cash on Hand",          debit: 3500,      credit: 0      },
    { accountId: "coa3",  name: "Bank — Main",            debit: 128450.75, credit: 0      },
    { accountId: "coa4",  name: "Accounts Receivable",   debit: 5700.5,    credit: 0      },
    { accountId: "coa5",  name: "VAT Receivable",         debit: 480,       credit: 0      },
    { accountId: "coa11", name: "Accounts Payable",       debit: 0,         credit: 2950   },
    { accountId: "coa12", name: "VAT Payable",            debit: 0,         credit: 720    },
    { accountId: "coa20", name: "Sales Revenue",          debit: 0,         credit: 13900  },
    { accountId: "coa27", name: "Utilities Expense",      debit: 570,       credit: 0      },
  ],
  pl: { revenue: 13900, cogs: 4100, expenses: 570, netIncome: 9230 },
  balanceSheet: { assets: 139651.25, liabilities: 2950, equity: 136701.25 },
  cashFlow: {
    operating: [
      { label: "Net Income",                            amount:  9230  },
      { label: "Add: Depreciation",                     amount:  1200  },
      { label: "Change in Accounts Receivable",         amount: -5700  },
      { label: "Change in Accounts Payable",            amount:  2950  },
      { label: "Change in Prepaid Expenses",            amount:  -200  },
    ],
    investing: [
      { label: "Purchase of Equipment",                 amount: -15000 },
      { label: "Proceeds from Asset Sale",              amount:  2500  },
    ],
    financing: [
      { label: "Bank Loan Proceeds",                    amount:  10000 },
      { label: "Loan Repayment",                        amount: -3000  },
      { label: "Owner Drawings",                        amount: -5000  },
    ],
  },
};

/** Compute trial balance rows for a given date range from live ledger lines. */
export function computeTrialBalance(fromDate, toDate) {
  const lines = getLedgerLines().filter((l) => {
    if (fromDate && l.date < fromDate) return false;
    if (toDate && l.date > toDate) return false;
    return true;
  });
  const map = {};
  for (const l of lines) {
    if (!map[l.accountId]) map[l.accountId] = { debit: 0, credit: 0 };
    map[l.accountId].debit  += l.debit  || 0;
    map[l.accountId].credit += l.credit || 0;
  }
  return FAKE_COA_ACCOUNTS
    .filter((a) => map[a.id])
    .map((a) => ({ accountId: a.id, name: a.name, code: a.code, debit: map[a.id].debit, credit: map[a.id].credit }));
}
