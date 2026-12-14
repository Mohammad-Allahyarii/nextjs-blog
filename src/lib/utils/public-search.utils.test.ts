import { describe, expect, it } from "vitest";

import {
  getSearchWords,
  resolvePublicPostListFilter,
} from "@/src/lib/utils/public-search.utils";

describe("resolvePublicPostListFilter", () => {
  it("reads a search before everything else", () => {
    expect(
      resolvePublicPostListFilter({
        q: "ری‌اکت",
        tag: "c#",
        category: "react",
      }),
    ).toEqual({ kind: "search", query: "ری‌اکت" });
  });

  it("reads a tag when the address has no search", () => {
    expect(
      resolvePublicPostListFilter({ tag: "c#", category: "react" }),
    ).toEqual({ kind: "tag", key: "c#" });
  });

  it("reads a category when the address has neither", () => {
    expect(resolvePublicPostListFilter({ category: "react" })).toEqual({
      kind: "category",
      key: "react",
    });
  });

  it("asks for the whole list of a clean address", () => {
    expect(resolvePublicPostListFilter({})).toEqual({ kind: "all" });
  });

  it("does not treat an empty value as a filter", () => {
    expect(resolvePublicPostListFilter({ q: undefined, tag: undefined })).toEqual(
      { kind: "all" },
    );
  });
});

describe("getSearchWords", () => {
  it("splits the query on whitespace", () => {
    expect(getSearchWords("ری‌اکت css")).toEqual(["ری‌اکت", "css"]);
  });

  it("collapses runs of spaces and keeps the half-space inside a word", () => {
    expect(getSearchWords("  ری‌اکت   css  ")).toEqual(["ری‌اکت", "css"]);
  });

  it("keeps at most five words", () => {
    expect(getSearchWords("1 2 3 4 5 6 7")).toEqual(["1", "2", "3", "4", "5"]);
  });
});
