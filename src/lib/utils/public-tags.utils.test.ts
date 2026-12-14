import { describe, expect, it } from "vitest";

import { resolvePublicTag } from "@/src/lib/utils/public-tags.utils";
import type { PublicTag } from "@/src/lib/types/public-tag.types";

const TAGS: PublicTag[] = [
  { id: 1, name: "ری‌اکت", slug: "ری-اکت", aliasKeys: ["react", "ری‌اکت"] },
  { id: 2, name: "C#", slug: "c#", aliasKeys: [] },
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
