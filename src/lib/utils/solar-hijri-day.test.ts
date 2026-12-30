import { describe, expect, it } from "vitest";

import { tehranDayOf } from "@/src/lib/utils/tehran-day";
import {
  dateToGregorianDay,
  gregorianDayToDate,
  solarHijriLabel,
} from "@/src/lib/utils/solar-hijri-day";

describe("solar-hijri-day conversion", () => {
  it("round-trips a Gregorian day through the DayPicker Date", () => {
    const day = "2026-03-21";

    expect(dateToGregorianDay(gregorianDayToDate(day))).toBe(day);
  });

  it("labels the first day of Farvardin", () => {
    expect(solarHijriLabel("2026-03-21")).toBe("۱ فروردین ۱۴۰۵");
  });

  it("labels the last day of Esfand in a leap year", () => {
    // 1403 is a leap year in the Solar Hijri calendar.
    expect(solarHijriLabel("2025-03-20")).toBe("۳۰ اسفند ۱۴۰۳");
  });

  it("labels the last day of Esfand in a non-leap year", () => {
    // 1404 is not a leap year, so Esfand has 29 days.
    expect(solarHijriLabel("2026-03-20")).toBe("۲۹ اسفند ۱۴۰۴");
  });

  it("keeps the Tehran day boundary on the UTC edge", () => {
    // 20:29:59 UTC is still 29 Esfand in Tehran; 20:30:00 UTC is 1 Farvardin.
    const before = tehranDayOf(new Date("2026-03-20T20:29:59.999Z"));
    const after = tehranDayOf(new Date("2026-03-20T20:30:00.000Z"));

    expect(before).toBe("2026-03-20");
    expect(after).toBe("2026-03-21");
    expect(solarHijriLabel(before)).toBe("۲۹ اسفند ۱۴۰۴");
    expect(solarHijriLabel(after)).toBe("۱ فروردین ۱۴۰۵");
  });
});
