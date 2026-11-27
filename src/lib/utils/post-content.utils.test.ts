import { describe, expect, it } from "vitest";

import { POST_EXCERPT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import { buildExcerpt } from "@/src/lib/utils/post-content.utils";

describe("buildExcerpt", () => {
  it("returns a short Persian paragraph unchanged", () => {
    expect(buildExcerpt("سلام دنیا")).toBe("سلام دنیا");
  });

  it("strips Markdown syntax", () => {
    const excerpt = buildExcerpt(
      [
        "# title",
        "",
        "**bold**",
        "",
        "[text](https://example.com)",
        "",
        "```js",
        "const hidden = true;",
        "```",
        "",
        "| a | b |",
        "| --- | --- |",
      ].join("\n"),
    );

    expect(excerpt).toBe("title bold text a b");
  });

  it("keeps the zero-width non-joiner inside a Persian word", () => {
    expect(buildExcerpt("می‌خواهم")).toContain("\u200c");
  });

  it("truncates a long paragraph and appends an ellipsis", () => {
    const excerpt = buildExcerpt("a".repeat(400));

    expect(Array.from(excerpt).length).toBeLessThanOrEqual(
      POST_EXCERPT_MAX_LENGTH + 1,
    );
    expect(excerpt.endsWith("…")).toBe(true);
  });

  it("does not truncate input that sits exactly at the limit", () => {
    const source = "a".repeat(POST_EXCERPT_MAX_LENGTH);
    const excerpt = buildExcerpt(source);

    expect(excerpt).toBe(source);
    expect(excerpt.includes("…")).toBe(false);
  });

  it("never splits an emoji at the cut position", () => {
    const excerpt = buildExcerpt("😀".repeat(200));
    const characters = Array.from(excerpt);

    expect(characters.at(-1)).toBe("…");
    expect(characters.length).toBe(POST_EXCERPT_MAX_LENGTH + 1);
    expect(characters.slice(0, -1).every((character) => character === "😀")).toBe(
      true,
    );
  });
});
