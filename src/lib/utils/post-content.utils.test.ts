import { describe, expect, it } from "vitest";

import { POST_EXCERPT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import {
  buildExcerpt,
  calculateReadingTime,
} from "@/src/lib/utils/post-content.utils";

// A word with letters, so every copy counts.
const words = (count: number): string =>
  Array.from({ length: count }, () => "کلمه").join(" ");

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

  it("truncates a long paragraph and keeps the ellipsis inside the limit", () => {
    const excerpt = buildExcerpt("a".repeat(400));

    expect(Array.from(excerpt).length).toBeLessThanOrEqual(
      POST_EXCERPT_MAX_LENGTH,
    );
    expect(excerpt.length).toBeLessThanOrEqual(POST_EXCERPT_MAX_LENGTH);
    expect(excerpt.endsWith("…")).toBe(true);
  });

  it("cuts long text at a word boundary", () => {
    const source = Array.from({ length: 100 }, () => "کلمه").join(" ");
    const excerpt = buildExcerpt(source);
    const body = excerpt.slice(0, -1);

    expect(excerpt.endsWith("…")).toBe(true);
    expect(body.split(" ").every((word) => word === "کلمه")).toBe(true);
    expect(excerpt.length).toBeLessThanOrEqual(POST_EXCERPT_MAX_LENGTH);
  });

  it("keeps half-spaces inside words and never ends on a dangling half-space", () => {
    const source = Array.from({ length: 100 }, () => "می‌خواهم").join(" ");
    const excerpt = buildExcerpt(source);
    const body = excerpt.slice(0, -1);

    expect(body.endsWith("\u200c")).toBe(false);
    expect(excerpt).not.toContain("\u200c…");
    expect(body.split(" ").every((word) => word === "می‌خواهم")).toBe(true);
    expect(Array.from(excerpt).length).toBeLessThanOrEqual(
      POST_EXCERPT_MAX_LENGTH,
    );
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
    expect(characters.length).toBeLessThanOrEqual(POST_EXCERPT_MAX_LENGTH);
    expect(excerpt.length).toBeLessThanOrEqual(POST_EXCERPT_MAX_LENGTH);
    expect(characters.slice(0, -1).every((character) => character === "😀")).toBe(
      true,
    );
  });
});

describe("calculateReadingTime", () => {
  it("returns one minute for an empty body", () => {
    expect(calculateReadingTime("")).toBe(1);
    expect(calculateReadingTime("   \n\t ")).toBe(1);
  });

  it("rounds 200 words down to one minute", () => {
    expect(calculateReadingTime(words(200))).toBe(1);
  });

  it("rounds 201 words up to two minutes", () => {
    expect(calculateReadingTime(words(201))).toBe(2);
  });

  it("keeps a zero-width non-joiner word as one word", () => {
    const joined = Array.from({ length: 200 }, () => "می‌خواهم").join(" ");

    expect(calculateReadingTime(joined)).toBe(1);
    expect(calculateReadingTime(`${joined} می‌خواهم`)).toBe(2);
  });

  it("does not count an image or its alt text", () => {
    const source = `${words(200)} ![نمودار کار](https://example.com/a.png)`;

    expect(calculateReadingTime(source)).toBe(1);
  });

  it("counts the text of a link and not its target", () => {
    const source = `${words(198)} [یک دو](https://example.com/a/b)`;

    expect(calculateReadingTime(source)).toBe(1);
  });

  it("does not count a bare URL", () => {
    const source = `${words(200)} https://example.com/a/b`;

    expect(calculateReadingTime(source)).toBe(1);
  });

  it("does not count the fence markers or the language name", () => {
    const source = [words(200), "```typescript", "```"].join("\n");

    expect(calculateReadingTime(source)).toBe(1);
  });

  it("counts the text inside a code block", () => {
    // 198 words plus the three tokens "const", "a" and "1".
    const source = [words(198), "```ts", "const a = 1;", "```"].join("\n");

    expect(calculateReadingTime(source)).toBe(2);
  });

  it("returns one minute for Markdown symbols only", () => {
    expect(calculateReadingTime("** ## --- | _ ~ > - ")).toBe(1);
  });
});
