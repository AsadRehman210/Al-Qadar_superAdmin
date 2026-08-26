import { FAKE_DESIGNATIONS } from "../Designations/designationFakeData";

// ─────────────────────────────────────────────
// Employee lifecycle status (Recruitment → Onboarding → Probation → Active →
// Resigned/Retired/Terminated/Absconding). Kept lowercase to match the
// existing "active"/"inactive" convention already relied on by Loans,
// Expenses, Payroll, Leave Management, Assets and Requests when they filter
// employees down to the ones currently employed.
// ─────────────────────────────────────────────
export const EMPLOYEE_STATUS_OPTIONS = [
  { id: "probation", title: "Probation" },
  { id: "active", title: "Active" },
  { id: "resigned", title: "Resigned" },
  { id: "retired", title: "Retired" },
  { id: "terminated", title: "Terminated" },
  { id: "absconding", title: "Absconding" },
];

export const EMPLOYEE_STATUS_BADGE = {
  probation: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
  active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  resigned: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-white/70",
  retired: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
  terminated: "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
  absconding: "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
};

export const FAKE_EMPLOYEES = [
  {
    _id: "emp001",
    adminId: "adm-1",
    merchantId: null,
    employee_id: "EMP-2024-001",
    name: "Ahmed Hassan",
    email: "ahmed.hassan@company.com",
    department: "Engineering",
    role: "Senior Developer",
    status: "active",
    image: null,
    createdAt: "2024-01-15",
  },
  {
    _id: "emp002",
    adminId: "adm-2",
    merchantId: "mer-8",
    employee_id: "EMP-2024-002",
    name: "Sara Mohammed",
    email: "sara.mohammed@company.com",
    department: "Human Resources",
    role: "HR Manager",
    status: "active",
    image: null,
    createdAt: "2024-02-20",
  },
  {
    _id: "emp003",
    adminId: "adm-3",
    merchantId: null,
    employee_id: "EMP-2024-003",
    name: "Omar Khalid",
    email: "omar.khalid@company.com",
    department: "Finance & Accounting",
    role: "Accountant",
    status: "resigned",
    image: null,
    createdAt: "2024-03-10",
  },
  {
    _id: "emp004",
    adminId: "adm-4",
    merchantId: "mer-10",
    employee_id: "EMP-2024-004",
    name: "Fatima Ali",
    email: "fatima.ali@company.com",
    department: "Marketing",
    role: "Marketing Lead",
    status: "active",
    image: null,
    createdAt: "2024-04-05",
  },
  {
    _id: "emp005",
    adminId: "adm-5",
    merchantId: null,
    employee_id: "EMP-2024-005",
    name: "Youssef Ibrahim",
    email: "youssef.ibrahim@company.com",
    department: "Engineering",
    role: "DevOps Engineer",
    status: "active",
    image: null,
    createdAt: "2024-05-12",
  },
  {
    _id: "emp006",
    adminId: "adm-6",
    merchantId: "mer-6",
    employee_id: "EMP-2024-006",
    name: "Layla Hassan",
    email: "layla.hassan@company.com",
    department: "Human Resources",
    role: "Recruitment Specialist",
    status: "active",
    image: null,
    createdAt: "2024-06-01",
  },
  {
    _id: "emp007",
    adminId: "adm-1",
    merchantId: null,
    employee_id: "EMP-2024-007",
    name: "Khalid Mansour",
    email: "khalid.mansour@company.com",
    department: "Finance & Accounting",
    role: "Financial Analyst",
    status: "terminated",
    image: null,
    createdAt: "2024-06-15",
  },
  {
    _id: "emp008",
    adminId: "adm-2",
    merchantId: "mer-8",
    employee_id: "EMP-2024-008",
    name: "Noor Abdullah",
    email: "noor.abdullah@company.com",
    department: "Marketing",
    role: "Content Writer",
    status: "active",
    image: null,
    createdAt: "2024-07-01",
  },
  {
    _id: "emp009",
    adminId: "adm-3",
    merchantId: null,
    employee_id: "EMP-2024-009",
    name: "Rashid Al-Otaibi",
    email: "rashid.otaibi@company.com",
    department: "Engineering",
    role: "QA Engineer",
    status: "active",
    image: null,
    createdAt: "2024-07-20",
  },
  {
    _id: "emp010",
    adminId: "adm-4",
    merchantId: "mer-10",
    employee_id: "EMP-2024-010",
    name: "Maha Al-Mutairi",
    email: "maha.mutairi@company.com",
    department: "Operations",
    role: "Operations Manager",
    status: "active",
    image: null,
    createdAt: "2024-08-08",
  },
];

export const FAKE_EMPLOYEE_DETAIL = {
  _id: "emp001",
  adminId: "adm-5",
  merchantId: null,
  employee_id: "EMP-2024-001",
  first_name: "Ahmed",
  last_name: "Hassan",
  gender: "Male",
  dob: "1990-05-15",
  email: "ahmed.hassan@company.com",
  phone: "+966501234567",
  address: "123 King Fahd Road, Riyadh",
  emergency_contact: "+966509876543",
  blood_group: "O+",
  marital_status: "Married",
  nationality: "Saudi",
  national_id: "1234567890",
  national_id_expiry: "2027-05-14",
  nationality_type: "Saudi",
  work_permit_no: null,
  work_permit_expiry: null,
  department: "Engineering",
  role: "Senior Developer",
  joining_date: "2024-01-15",
  manager: "Tech Lead",
  status: "active",
  work_location: "Riyadh HQ",
  employment_type: "Permanent",
  probation_end: "2024-04-15",
  resignation_date: null,
  retirement_date: null,
  termination_date: null,
  last_seen_date: null,
  shift_type: "Day",
  education: "BSc Computer Science - King Saud University",
  certifications: "AWS Certified, PMP",
  skills: "React, Node.js, Python",
  basic_salary: 15000,
  allowances: 3000,
  deductions: 500,
  net_salary: 17500,
  bank_name: "Al Rajhi Bank",
  branch_name: "Main Branch – Riyadh",
  branch_code: "4001",
  account_no: "****1234",
  ifsc: "RJHISARI",
  pf_number: "PF-12345",
  salary_effective_from: "2024-01-01",
  salary_effective_to: "2024-12-31",
  overtime_rate: 90,
};

// ─────────────────────────────────────────────
// Reporting hierarchy (line managers)
// Maps an employee _id -> their line-manager's _id.
// This is the foundation for the Employee → Manager → HR approval rule.
// ─────────────────────────────────────────────
export const EMPLOYEE_MANAGER_MAP = {
  emp010: null, // Maha Al-Mutairi (Operations Manager) — top of chain
  emp002: "emp010", // Sara Mohammed (HR Manager)
  emp004: "emp010", // Fatima Ali (Marketing Lead)
  emp001: "emp010", // Ahmed Hassan (Senior Developer / Eng lead)
  emp005: "emp001", // Youssef Ibrahim (DevOps) -> Ahmed
  emp009: "emp001", // Rashid (QA) -> Ahmed
  emp003: "emp010", // Omar Khalid (Accountant)
  emp007: "emp010", // Khalid Mansour (Financial Analyst)
  emp006: "emp002", // Layla (Recruitment Specialist) -> Sara (HR)
  emp008: "emp004", // Noor (Content Writer) -> Fatima
};

// Enrich each employee record with reportsTo + managerName (mutating object
// contents is fine — the const binding stays the same array reference).
FAKE_EMPLOYEES.forEach((emp) => {
  emp.reportsTo = EMPLOYEE_MANAGER_MAP[emp._id] ?? null;
  const mgr = FAKE_EMPLOYEES.find((m) => m._id === emp.reportsTo);
  emp.managerName = mgr ? mgr.name : "";
});

export const getEmployeeById = (id) =>
  FAKE_EMPLOYEES.find((e) => e._id === id || e.employee_id === id) || null;

/** Returns the line manager record for a given employee id (or HR fallback). */
export function getManagerFor(employeeId) {
  const emp = getEmployeeById(employeeId);
  if (!emp) return null;
  const managerId = emp.reportsTo;
  const manager = managerId ? getEmployeeById(managerId) : null;
  // Top-of-chain employees route directly to the HR Manager as their approver.
  if (!manager) {
    return FAKE_EMPLOYEES.find((e) => e.role === "HR Manager") || null;
  }
  return manager;
}

/** Dropdown-ready options for active employees. */
export const getActiveEmployeeOptions = () =>
  FAKE_EMPLOYEES.filter((e) => e.status === "active").map((e) => ({
    _id: e._id,
    id: e._id,
    title: `${e.name} (${e.employee_id})`,
    name: e.name,
    employee_id: e.employee_id,
    department: e.department,
    designation: e.role,
    reportsTo: e.reportsTo,
    managerName: e.managerName,
  }));

// ─────────────────────────────────────────────
// Full detail records keyed by _id. Only the seed "emp001" ships with a rich
// demo record — every other seed employee (and the Employee Detail page)
// falls back to it for missing fields. Employees added through the Add
// Employee wizard get their own full record here so their detail page shows
// what was actually submitted instead of the seed demo data.
// ─────────────────────────────────────────────
export const EMPLOYEE_DETAILS_BY_ID = {
  emp001: FAKE_EMPLOYEE_DETAIL,
};

// Backfill a full salary record for every other seed employee (emp002-010)
// using the same basic-salary formula Payroll and Provident Fund each used
// to independently re-derive, so there's one source of truth for what an
// employee actually earns instead of three slightly-different guesses.
//
// This runs lazily (on first call to a function that reads/writes
// EMPLOYEE_DETAILS_BY_ID) rather than eagerly at module load: this module and
// Designations/designationFakeData.js import from each other, and reading
// FAKE_DESIGNATIONS at module-evaluation time hits it mid-init depending on
// which of the two modules a given page happens to load first
// (ReferenceError: Cannot access 'FAKE_DESIGNATIONS' before initialization).
// Deferring to first actual use guarantees both modules have finished loading.
const SEED_ALLOWANCES = { medical_allowance: 500, transport_allowance: 600, food_allowance: 400, mobile_allowance: 200 };
let _detailsBackfilled = false;
const ensureDetailsBackfilled = () => {
  if (_detailsBackfilled) return;
  _detailsBackfilled = true;
  FAKE_EMPLOYEES.forEach((emp) => {
    if (EMPLOYEE_DETAILS_BY_ID[emp._id]) return;
    const seed = emp._id.charCodeAt(emp._id.length - 1);
    const basic_salary = 12000 + (seed % 8) * 1000;
    const designation = FAKE_DESIGNATIONS.find((d) => d.title === emp.role);
    const [first_name, ...rest] = emp.name.split(" ");
    EMPLOYEE_DETAILS_BY_ID[emp._id] = {
      ...FAKE_EMPLOYEE_DETAIL,
      _id: emp._id,
      employee_id: emp.employee_id,
      name: emp.name,
      first_name,
      last_name: rest.join(" "),
      email: emp.email,
      department: emp.department,
      role: emp.role,
      status: emp.status,
      joining_date: emp.createdAt,
      basic_salary,
      hra: Math.round(basic_salary * 0.25),
      ...SEED_ALLOWANCES,
      travel_allowance: 0,
      other_allowances: 0,
      overtime_rate: designation?.overtimeRate ?? 0,
    };
  });
};

export const getEmployeeDetailById = (id) => {
  ensureDetailsBackfilled();
  return EMPLOYEE_DETAILS_BY_ID[id] || null;
};

/** Updates an employee's lifecycle status everywhere it's tracked. */
export const updateEmployeeStatus = (id, status) => {
  ensureDetailsBackfilled();
  const listEmp = FAKE_EMPLOYEES.find((e) => e._id === id);
  if (listEmp) listEmp.status = status;
  const detail = EMPLOYEE_DETAILS_BY_ID[id];
  if (detail) detail.status = status;
};

let _employeeSeq = FAKE_EMPLOYEES.length;

// Fields that identify a specific fake person (emp001 / Ahmed Hassan) rather
// than a generic structural default. addEmployee must not leak these onto a
// new hire that didn't actually supply them — callers that only know a few
// fields (e.g. a fresh hire from Recruitment) should see blanks on their
// Personal Details tab, not someone else's email/national ID/bank account.
const PERSONAL_IDENTITY_KEYS = [
  "gender", "dob", "email", "phone", "address", "emergency_contact",
  "blood_group", "marital_status", "nationality", "national_id",
  "national_id_expiry", "nationality_type", "work_permit_no", "work_permit_expiry",
];
const EMPLOYEE_STRUCTURAL_DEFAULTS = Object.fromEntries(
  Object.entries(FAKE_EMPLOYEE_DETAIL).filter(
    ([key]) => !PERSONAL_IDENTITY_KEYS.includes(key),
  ),
);

/** Adds a new employee from the merged Add Employee wizard data and returns the stored record. */
export const addEmployee = (formData) => {
  ensureDetailsBackfilled();
  _employeeSeq += 1;
  const _id = `emp${String(_employeeSeq).padStart(3, "0")}`;
  const year = new Date().getFullYear();
  const employee_id =
    formData.employee_id || `EMP-${year}-${String(_employeeSeq).padStart(3, "0")}`;
  const name = `${formData.first_name || ""} ${formData.last_name || ""}`.trim();

  const record = {
    ...EMPLOYEE_STRUCTURAL_DEFAULTS,
    ...formData,
    _id,
    employee_id,
    name,
    status: formData.status || "probation",
    reportsTo: null,
    managerName: formData.manager || "",
  };

  FAKE_EMPLOYEES.push({
    _id,
    employee_id,
    name,
    email: record.email,
    department: record.department,
    role: record.role,
    status: record.status,
    image: record.image || null,
    createdAt: new Date().toISOString().slice(0, 10),
    reportsTo: null,
    managerName: record.managerName,
  });

  EMPLOYEE_DETAILS_BY_ID[_id] = record;
  return record;
};
