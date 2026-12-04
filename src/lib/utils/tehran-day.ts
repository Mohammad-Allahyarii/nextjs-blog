// The one place that turns a Tehran calendar day into UTC instants.
//
// Iran does not observe daylight saving time, so the offset is a fixed
// +03:30 all year round. Every Tehran day is therefore exactly 24 hours long,
// and the day boundary never has to be resolved with Intl arithmetic.

const TEHRAN_OFFSET = "+03:30";

/** True only for a real Gregorian day written as YYYY-MM-DD. */
export function isTehranDay(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const date = new Date(Date.UTC(year, month - 1, day));

  // 2026-02-31 would roll over to March; a real day stays where it is.
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** First instant of a Tehran day, e.g. 2026-12-04 -> 2026-12-03T20:30:00.000Z. */
export function tehranDayStartUtc(day: string): Date {
  return new Date(`${day}T00:00:00.000${TEHRAN_OFFSET}`);
}

/** Last instant of a Tehran day, so `to` includes the whole day itself. */
export function tehranDayEndUtc(day: string): Date {
  return new Date(`${day}T23:59:59.999${TEHRAN_OFFSET}`);
}

const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tehran",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** The Tehran day an instant falls in, as YYYY-MM-DD. */
export function tehranDayOf(date: Date): string {
  return dayFormatter.format(date);
}

/** Moves a day by whole days, crossing months and years. */
export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
}
