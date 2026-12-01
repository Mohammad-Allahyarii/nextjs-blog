import { describe, expect, it } from "vitest";

import {
  formatBadgeCount,
  formatBadgeLabel,
} from "@/src/lib/utils/nav-badge.utils";

describe("formatBadgeCount", () => {
  it("formats small counts with Persian digits", () => {
    expect(formatBadgeCount(0)).toBe("۰");
    expect(formatBadgeCount(1)).toBe("۱");
    expect(formatBadgeCount(7)).toBe("۷");
    expect(formatBadgeCount(99)).toBe("۹۹");
  });

  it("collapses everything above the limit", () => {
    expect(formatBadgeCount(100)).toBe("۹۹+");
    expect(formatBadgeCount(1234)).toBe("۹۹+");
  });
});

describe("formatBadgeLabel", () => {
  it("names the pending count", () => {
    expect(formatBadgeLabel(1)).toBe("۱ مقاله در انتظار بررسی");
    expect(formatBadgeLabel(7)).toBe("۷ مقاله در انتظار بررسی");
    expect(formatBadgeLabel(99)).toBe("۹۹ مقاله در انتظار بررسی");
  });

  it("spells the overflow out instead of reading a plus sign", () => {
    expect(formatBadgeLabel(100)).toBe("بیش از ۹۹ مقاله در انتظار بررسی");
    expect(formatBadgeLabel(4321)).toBe("بیش از ۹۹ مقاله در انتظار بررسی");
  });
});
