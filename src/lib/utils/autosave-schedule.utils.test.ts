import { describe, expect, it } from "vitest";

import {
  AUTOSAVE_DEBOUNCE_MS,
  AUTOSAVE_MAX_WAIT_MS,
  AUTOSAVE_MIN_INTERVAL_MS,
  AUTOSAVE_RATE_LIMIT_WAIT_MS,
  AUTOSAVE_RETRY_MS,
  getAutosaveDelay,
} from "@/src/lib/utils/autosave-schedule.utils";

describe("autosave constants", () => {
  it("uses the requested timings", () => {
    expect(AUTOSAVE_DEBOUNCE_MS).toBe(10_000);
    expect(AUTOSAVE_MAX_WAIT_MS).toBe(60_000);
    expect(AUTOSAVE_MIN_INTERVAL_MS).toBe(15_000);
    expect(AUTOSAVE_RETRY_MS).toBe(60_000);
    expect(AUTOSAVE_RATE_LIMIT_WAIT_MS).toBe(5 * 60_000);
  });
});

describe("getAutosaveDelay", () => {
  it("waits 10 seconds after the first change", () => {
    expect(
      getAutosaveDelay({ now: 1_000, batchStartAt: null, lastRequestAt: null }),
    ).toBe(10_000);
  });

  it("restarts the 10 second debounce on each new change inside the wait", () => {
    expect(
      getAutosaveDelay({
        now: 5_000,
        batchStartAt: 1_000,
        lastRequestAt: null,
      }),
    ).toBe(10_000);
  });

  it("sends at 60 seconds during continuous typing", () => {
    // First change at 0, still typing at 55s: 60s max wait beats 65s debounce.
    expect(
      getAutosaveDelay({
        now: 55_000,
        batchStartAt: 0,
        lastRequestAt: null,
      }),
    ).toBe(5_000);

    // At the 60s mark the attempt is due immediately.
    expect(
      getAutosaveDelay({ now: 60_000, batchStartAt: 0, lastRequestAt: null }),
    ).toBe(0);
  });

  it("never sends less than 15 seconds after the previous request", () => {
    // Last request at 0, a change at 1s would fire at 11s; wait until 15s.
    expect(
      getAutosaveDelay({ now: 1_000, batchStartAt: 1_000, lastRequestAt: 0 }),
    ).toBe(14_000);

    // A change right after the previous request also waits the full 15s.
    expect(
      getAutosaveDelay({ now: 0, batchStartAt: 0, lastRequestAt: 0 }),
    ).toBe(15_000);
  });

  it("keeps the 15 second gap even when the 60 second max wait has passed", () => {
    // The previous request started at 50s, then typing continues past max wait.
    expect(
      getAutosaveDelay({
        now: 55_000,
        batchStartAt: 0,
        lastRequestAt: 50_000,
      }),
    ).toBe(10_000);
  });
});
