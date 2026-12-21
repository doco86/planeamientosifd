import type { Day } from "./types";

const dayMap: Record<Day, number> = {
  Domingo: 0, Lunes: 1, Martes: 2, Miércoles: 3, Jueves: 4, Viernes: 5, Sábado: 6
};

export function sessionDates(start: string, end: string, days: Day[]) {
  const dates: string[] = [];
  if (!start || !end || !days.length) return dates;
  const cursor = new Date(`${start}T12:00:00`);
  const last = new Date(`${end}T12:00:00`);
  const allowed = new Set(days.map(d => dayMap[d]));
  while (cursor <= last && dates.length < 260) {
    if (allowed.has(cursor.getDay())) dates.push(cursor.toISOString().slice(0, 10));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}
