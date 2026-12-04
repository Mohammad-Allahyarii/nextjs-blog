import { describe, expect, it } from "vitest";

import {
  addDays,
  isTehranDay,
  tehranDayEndUtc,
  tehranDayOf,
  tehranDayStartUtc,
} from "@/src/lib/utils/tehran-day";

const DAY_MS = 24 * 60 * 60 * 1000;

describe("tehranDayStartUtc", () => {
  it("starts a Tehran day at 20:30 UTC on the previous day", () => {
    expect(tehranDayStartUtc("2026-12-04").toISOString()).toBe(
      "2026-12-03T20:30:00.000Z",
    );
  });
});

describe("tehranDayEndUtc", () => {
  it("ends the day 24 hours after it starts, so `to` includes it", () => {
    const start = tehranDayStartUtc("2026-12-04").getTime();
    const end = tehranDayEndUtc("2026-12-04").getTime();

    expect(end - start).toBe(DAY_MS - 1);
    expect(tehranDayEndUtc("2026-12-04").toISOString()).toBe(
      "2026-12-04T20:29:59.999Z",
    );
  });
});

describe("tehranDayOf", () => {
  it("keeps an instant just after Tehran midnight inside that day", () => {
    // 00:20 in Tehran is still the previous day in UTC.
    const moment = new Date("2026-12-04T00:20:00.000+03:30");

    expect(tehranDayOf(moment)).toBe("2026-12-04");
    expect(tehranDayOf(new Date("2026-12-03T20:29:59.999Z"))).toBe("2026-12-03");
    expect(tehranDayOf(new Date("2026-12-03T20:30:00.000Z"))).toBe("2026-12-04");
  });

  it("keeps an instant just before Tehran midnight inside that day", () => {
    // 23:50 in Tehran is already the next day in UTC.
    expect(tehranDayOf(new Date("2026-12-04T23:50:00.000+03:30"))).toBe(
      "2026-12-04",
    );
  });
});

describe("isTehranDay", () => {
  it("accepts a real Gregorian day", () => {
    expect(isTehranDay("2026-12-04")).toBe(true);
  });

  it("rejects a day that does not exist", () => {
    expect(isTehranDay("2026-02-31")).toBe(false);
  });

  it("rejects another format", () => {
    expect(isTehranDay("04/12/2026")).toBe(false);
    expect(isTehranDay("")).toBe(false);
  });
});

describe("addDays", () => {
  it("crosses a month boundary", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
  });

  it("crosses a year boundary backwards", () => {
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });
});
