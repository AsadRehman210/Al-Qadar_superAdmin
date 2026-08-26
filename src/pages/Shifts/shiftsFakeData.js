export const calcShiftWorkingHours = (start, end, breakMinutes = 0) => {
  if (!start || !end) return 0;
  const [h1, m1] = start.split(":").map(Number);
  const [h2, m2] = end.split(":").map(Number);
  let mins = h2 * 60 + m2 - (h1 * 60 + m1);
  if (mins < 0) mins += 24 * 60;
  return Math.max(0, Math.round(((mins - (breakMinutes || 0)) / 60) * 100) / 100);
};

let _shifts = [
  { id: "shift-day", name: "General / Day", start: "09:00", end: "18:00", breakMinutes: 60, adminId: "adm-1", merchantId: null },
  { id: "shift-morning", name: "Morning", start: "06:00", end: "14:00", breakMinutes: 30, adminId: "adm-2", merchantId: "mer-2" },
  { id: "shift-evening", name: "Evening", start: "14:00", end: "22:00", breakMinutes: 30, adminId: "adm-3", merchantId: null },
  { id: "shift-night", name: "Night", start: "22:00", end: "06:00", breakMinutes: 45, adminId: "adm-4", merchantId: "mer-4" },
].map((s) => ({ ...s, workingHours: calcShiftWorkingHours(s.start, s.end, s.breakMinutes) }));

export const FAKE_SHIFTS = _shifts;

export const getShifts = () => [..._shifts];

export const getShiftById = (id) => _shifts.find((s) => s.id === id) || null;

export const addShift = (data) => {
  const shift = {
    id: `shift-${Date.now()}`,
    name: data.name,
    start: data.start,
    end: data.end,
    breakMinutes: +data.breakMinutes || 0,
    workingHours: calcShiftWorkingHours(data.start, data.end, +data.breakMinutes || 0),
  };
  _shifts = [..._shifts, shift];
  return shift;
};

export const updateShift = (id, data) => {
  _shifts = _shifts.map((s) => {
    if (s.id !== id) return s;
    const next = { ...s, ...data, breakMinutes: +data.breakMinutes || 0 };
    return { ...next, workingHours: calcShiftWorkingHours(next.start, next.end, next.breakMinutes) };
  });
};

export const deleteShift = (id) => {
  _shifts = _shifts.filter((s) => s.id !== id);
};
