export const calcShiftWorkingHours = (start, end, breakMinutes = 0) => {
  if (!start || !end) return 0;
  const [h1, m1] = start.split(":").map(Number);
  const [h2, m2] = end.split(":").map(Number);
  let mins = h2 * 60 + m2 - (h1 * 60 + m1);
  if (mins < 0) mins += 24 * 60;
  return Math.max(0, Math.round(((mins - (breakMinutes || 0)) / 60) * 100) / 100);
};

// In-memory shift store. Starts empty — no seeded rows. There is no shifts
// backend yet, so shifts live only for the current browser session.
let _shifts = [];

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
