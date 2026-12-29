/** Days as "MM-DD". The site runs on Indian time, so "today" changes at midnight in India, wherever the server is. */
const INDIA = "Asia/Kolkata";
const LEAP_YEAR = 2024; // so that 29 February exists

export function today(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: INDIA, month: "2-digit", day: "2-digit" }).format(now);
}

/** Counts up by one every midnight in India. Everyone gets the same game on the same day. */
export function dayNumber(now = new Date()): number {
  return Math.floor((now.getTime() + 5.5 * 60 * 60 * 1000) / 86_400_000);
}

const toDate = (day: string) => new Date(`${LEAP_YEAR}-${day}T00:00:00Z`);

export function isDay(text: string): boolean {
  if (!/^\d\d-\d\d$/.test(text)) return false;
  const date = toDate(text);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(5, 10) === text; // 02-31 turns into another day
}

export function shiftDay(day: string, by: number): string {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + by);
  return date.toISOString().slice(5, 10);
}

export const dayName = (day: string) => toDate(day).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
