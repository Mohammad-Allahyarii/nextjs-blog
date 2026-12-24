import { describe, expect, it } from "vitest";

import { isFileDrag } from "@/src/lib/utils/file-drag.utils";

describe("isFileDrag", () => {
  it("detects a file drag", () => {
    expect(isFileDrag({ types: ["Files"] })).toBe(true);
    expect(isFileDrag({ types: ["text/plain", "Files"] })).toBe(true);
  });

  it("ignores text drags", () => {
    expect(isFileDrag({ types: ["text/plain"] })).toBe(false);
    expect(isFileDrag({ types: ["text/html", "text/plain"] })).toBe(false);
  });

  it("handles empty and missing data", () => {
    expect(isFileDrag({ types: [] })).toBe(false);
    expect(isFileDrag(null)).toBe(false);
    expect(isFileDrag(undefined)).toBe(false);
  });
});
