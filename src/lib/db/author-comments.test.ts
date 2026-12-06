import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { paginateAuthorComments } from "@/src/lib/db/author-comments";

describe("paginateAuthorComments", () => {
  it("returns an empty page when there are no rows", () => {
    const result = paginateAuthorComments([]);
    expect(result).toEqual({ items: [], nextCursor: null });
  });

  it("returns all rows when there are fewer than 21", () => {
    const rows = Array.from({ length: 5 }, (_, index) => ({ id: index + 1 }));
    const result = paginateAuthorComments(rows);
    expect(result.items).toHaveLength(5);
    expect(result.nextCursor).toBeNull();
  });

  it("returns 20 rows with no cursor when there are exactly 20", () => {
    const rows = Array.from({ length: 20 }, (_, index) => ({ id: index + 1 }));
    const result = paginateAuthorComments(rows);
    expect(result.items).toHaveLength(20);
    expect(result.nextCursor).toBeNull();
  });

  it("returns 20 rows and the 20th id as cursor when there are 21", () => {
    const rows = Array.from({ length: 21 }, (_, index) => ({ id: index + 1 }));
    const result = paginateAuthorComments(rows);
    expect(result.items).toHaveLength(20);
    expect(result.nextCursor).toBe(20);
  });
});
