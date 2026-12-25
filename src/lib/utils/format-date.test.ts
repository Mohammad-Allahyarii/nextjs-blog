import { describe, expect, it } from "vitest";

import {
  formatDateTime,
  formatPersianDayMonth,
  formatTehranTime,
} from "@/src/lib/utils/format-date";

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

describe("formatTehranTime", () => {
  it("shows the Tehran clock time in Persian digits", () => {
    expect(formatTehranTime("2026-12-04T10:00:00.000Z")).toBe("۱۳:۳۰");
  });

  it("uses midnight as 00:00 in Tehran", () => {
    expect(formatTehranTime("2026-12-20T20:30:00.000Z")).toBe("۰۰:۰۰");
  });

  it("returns a dash for an invalid date", () => {
    expect(formatTehranTime("invalid")).toBe("—");
  });
});

describe("formatDateTime", () => {
  it("shows the Tehran date and time in Persian digits", () => {
    // 10:00 UTC is 13:30 in Tehran.
    expect(formatDateTime("2026-12-04T10:00:00.000Z")).toBe(
      "۱۳ آذر ۱۴۰۵، ۱۳:۳۰",
    );
  });

  it("uses the next Tehran day near the UTC midnight", () => {
    // 20:30 UTC is already midnight of the next day in Tehran (+03:30).
    expect(formatDateTime("2026-12-20T20:30:00.000Z")).toBe(
      "۳۰ آذر ۱۴۰۵، ۰:۰۰",
    );
  });

  it("returns a dash for an invalid date", () => {
    expect(formatDateTime("invalid")).toBe("—");
  });
});
