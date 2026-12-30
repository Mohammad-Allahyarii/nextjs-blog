import { faIR, getDateLib } from "@daypicker/persian";

import { isTehranDay, tehranDayOf } from "@/src/lib/utils/tehran-day";

/**
 * Turn a Gregorian `YYYY-MM-DD` day into the `Date` DayPicker uses for that
 * calendar day. The date keeps its local calendar fields, so it does not drift
 * with the server time zone.
 */
export function gregorianDayToDate(day: string): Date {
  const year = Number(day.slice(0, 4));
  const month = Number(day.slice(5, 7));
  const date = Number(day.slice(8, 10));

  return new Date(year, month - 1, date);
}

/**
 * Read a DayPicker `Date` back as a Gregorian `YYYY-MM-DD` day. Local calendar
 * fields are used on purpose: `toISOString()` would shift the day in Tehran.
 */
export function dateToGregorianDay(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/** True only for a real Gregorian day written as `YYYY-MM-DD`. */
export function isValidGregorianDay(day: string): boolean {
  return isTehranDay(day);
}

/** Persian label for a Gregorian day, e.g. «۱ فروردین ۱۴۰۵». */
export function solarHijriLabel(day: string): string {
  if (!isTehranDay(day)) return "";

  const dateLib = getDateLib({ locale: faIR, numerals: "arabext" });

  return dateLib.format(gregorianDayToDate(day), "d MMMM yyyy");
}

/** Today's Tehran day, kept as a Gregorian `YYYY-MM-DD` value. */
export function tehranTodayDay(now: Date = new Date()): string {
  return tehranDayOf(now);
}
