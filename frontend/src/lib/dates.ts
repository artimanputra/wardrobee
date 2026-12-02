/** Local-date helpers. Dates are "YYYY-MM-DD" strings in the user's own time zone (no UTC shifting). */

export const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const fromISODate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = () => toISODate(new Date());

/** Day cells for a Monday-first month grid; null pads the first week. */
export function monthGrid(year: number, month: number): (Date | null)[] {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // Monday = 0
  const days = new Date(year, month + 1, 0).getDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => new Date(year, month, i + 1))];
}

export const formatLong = (s: string) =>
  fromISODate(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

export const formatShort = (s: string) => fromISODate(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" }).toUpperCase();

/** "09:30:00" → "9:30 AM". */
export function formatTime(t: string | null): string | null {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}
