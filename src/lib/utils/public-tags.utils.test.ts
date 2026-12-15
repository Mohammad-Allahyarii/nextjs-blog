import { describe, expect, it } from "vitest";

import {
  resolvePublicTag,
  selectSuggestedTags,
} from "@/src/lib/utils/public-tags.utils";
import type { PublicTag } from "@/src/lib/types/public-tag.types";

const TAGS: PublicTag[] = [
  {
    id: 1,
    name: "ری‌اکت",
    slug: "ری-اکت",
    aliasKeys: ["react", "ری‌اکت"],
    isSuggested: true,
    publishedPostCount: 9,
  },
  {
    id: 2,
    name: "C#",
    slug: "c#",
    aliasKeys: [],
    isSuggested: false,
    publishedPostCount: 4,
  },
];

describe("resolvePublicTag", () => {
  it("resolves the current key without a redirect", () => {
    expect(resolvePublicTag(TAGS, "ری-اکت")).toEqual({
      tag: TAGS[0],
      redirectKey: null,
    });
  });

  it("resolves an old key and names the current one", () => {
    expect(resolvePublicTag(TAGS, "react")).toEqual({
      tag: TAGS[0],
      redirectKey: "ری-اکت",
    });
  });

  it("resolves a key with a symbol", () => {
    expect(resolvePublicTag(TAGS, "c#")).toEqual({
      tag: TAGS[1],
      redirectKey: null,
    });
  });

  it("returns null for an unknown key", () => {
    expect(resolvePublicTag(TAGS, "svelte")).toBeNull();
  });

  it("returns null for an empty list", () => {
    expect(resolvePublicTag([], "react")).toBeNull();
  });
});

describe("selectSuggestedTags", () => {
  const SUGGESTED: PublicTag[] = [
    {
      id: 1,
      name: "ری‌اکت",
      slug: "ری-اکت",
      aliasKeys: [],
      isSuggested: true,
      publishedPostCount: 3,
    },
    {
      id: 2,
      name: "سی‌اس‌اس",
      slug: "css",
      aliasKeys: [],
      isSuggested: true,
      publishedPostCount: 9,
    },
    {
      id: 3,
      name: "بدون مقاله",
      slug: "empty",
      aliasKeys: [],
      isSuggested: true,
      publishedPostCount: 0,
    },
    {
      id: 4,
      name: "ساخته‌ی نویسنده",
      slug: "author-tag",
      aliasKeys: [],
      isSuggested: false,
      publishedPostCount: 8,
    },
  ];

  it("keeps only a suggested tag with a published post", () => {
    expect(selectSuggestedTags(SUGGESTED, 8)).toEqual([
      { name: "سی‌اس‌اس", slug: "css" },
      { name: "ری‌اکت", slug: "ری-اکت" },
    ]);
  });

  it("puts the most used tag first and caps the list", () => {
    expect(selectSuggestedTags(SUGGESTED, 1)).toEqual([
      { name: "سی‌اس‌اس", slug: "css" },
    ]);
  });

  it("does not change the order of the given list", () => {
    const given = [...SUGGESTED];

    selectSuggestedTags(given, 8);

    expect(given.map((tag) => tag.id)).toEqual([1, 2, 3, 4]);
  });
});
