import { describe, expect, it } from "vitest";

import { formatPersianDayMonth } from "@/src/lib/utils/format-date";

describe("formatPersianDayMonth", () => {
  it("shows the Tehran day and Solar Hijri month in Persian digits", () => {
    // 2026-12-21 in Tehran is the last day of Azar.
    expect(formatPersianDayMonth(new Date("2026-12-21T10:00:00.000Z"))).toBe(
      "۳۰ آذر",
    );
  });

  it("uses the Tehran day near the UTC midnight", () => {
    // 20:30 UTC is already 00:00 of the next day in Tehran (+03:30).
    expect(formatPersianDayMonth(new Date("2026-12-20T20:30:00.000Z"))).toBe(
      "۳۰ آذر",
    );
    expect(formatPersianDayMonth(new Date("2026-12-20T20:00:00.000Z"))).toBe(
      "۲۹ آذر",
    );
  });

  it("starts the year on Nowruz", () => {
    expect(formatPersianDayMonth(new Date("2026-03-20T20:30:00.000Z"))).toBe(
      "۱ فروردین",
    );
  });

  it("returns a dash for an invalid date", () => {
    expect(formatPersianDayMonth(new Date("invalid"))).toBe("—");
  });
});
