const DAY_MS = 24 * 60 * 60 * 1000;
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

// Week runs Saturday (index 0) to Thursday (index 5). Friday is off.
export const DAY_NAMES = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];

const toUtc = (ymd: string) => new Date(`${ymd}T00:00:00Z`);

export const isYmd = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toUtc(s).getTime());

export const isMonth = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}$/.test(s);

export function addDays(ymd: string, n: number): string {
  return new Date(toUtc(ymd).getTime() + n * DAY_MS).toISOString().slice(0, 10);
}

export function addMonths(ym: string, n: number): string {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

export function weekStartOf(ymd: string): string {
  const dow = toUtc(ymd).getUTCDay();
  return addDays(ymd, -((dow + 1) % 7));
}

export function dayIndexOf(ymd: string, weekStart: string): number {
  return Math.round((toUtc(ymd).getTime() - toUtc(weekStart).getTime()) / DAY_MS);
}

export function weekDays(weekStart: string) {
  return DAY_NAMES.map((name, index) => ({ index, name, date: addDays(weekStart, index) }));
}

export function dhakaNow() {
  const iso = new Date(Date.now() + DHAKA_OFFSET_MS).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16), stamp: iso.slice(0, 16).replace("T", " ") };
}

export function dhakaStamp(): string {
  return new Date(Date.now() + DHAKA_OFFSET_MS).toISOString().slice(0, 19).replace("T", " ");
}

// Next week's Saturday: the week employees plan on Thursday night.
export function upcomingWeekStart(): string {
  return addDays(weekStartOf(dhakaNow().date), 7);
}

// Default deadline: Thursday before the week starts, 23:59 (Dhaka time).
export function deadlineOf(weekStart: string, override: string | null): string {
  return override ?? `${addDays(weekStart, -2)} 23:59`;
}

export function isOpenForEmployees(
  weekStart: string,
  week?: { locked: number; deadline_override: string | null },
): boolean {
  if (week?.locked) return false;
  return dhakaNow().stamp <= deadlineOf(weekStart, week?.deadline_override ?? null);
}

export function formatDate(ymd: string): string {
  return toUtc(ymd).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDayDate(ymd: string): string {
  const [year, month, day] = ymd.split("-");
  return `${day}/${month}/${year}`;
}

export function formatDeadline(stamp: string): string {
  const [date, time] = stamp.split(" ");
  return `${formatDate(date)}, ${time}`;
}

export function monthLabel(ym: string): string {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    month: "long",
    year: "numeric",
  });
}

export function monthRange(ym: string): { from: string; to: string } {
  const [y, m] = ym.split("-").map(Number);
  const nextStart = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
  return { from: `${ym}-01`, to: addDays(nextStart, -1) };
}

export const currentMonth = () => dhakaNow().date.slice(0, 7);

export const taka = (n: number) => `৳${n.toLocaleString("en-US")}`;
