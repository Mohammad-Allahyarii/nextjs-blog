import { describe, expect, it } from "vitest";

import {
  dedupeTagNames,
  isValidTagName,
  normalizeTagName,
  parseTagInput,
  tagKey,
  TAG_NAME_MAX_LENGTH,
} from "@/src/lib/utils/tag-key";

describe("normalizeTagName", () => {
  it("trims and collapses spaces", () => {
    expect(normalizeTagName("  ری‌اکت   و نکست  ")).toBe("ری‌اکت و نکست");
  });

  it("removes tabs and line breaks as control characters", () => {
    expect(normalizeTagName("a\n\tb")).toBe("ab");
  });

  it("removes one leading hash", () => {
    expect(normalizeTagName("#ری‌اکت")).toBe("ری‌اکت");
    expect(normalizeTagName("  #  #ری‌اکت")).toBe("#ری‌اکت");
  });

  it("uses the Persian letters ی and ک", () => {
    expect(normalizeTagName("كيف")).toBe("کیف");
  });

  it("removes control characters and bidi marks", () => {
    expect(normalizeTagName("a\u0000b\u200fc")).toBe("abc");
  });

  it("keeps case and the half-space", () => {
    expect(normalizeTagName(" React ")).toBe("React");
    expect(normalizeTagName("ری‌اکت")).toBe("ری‌اکت");
    expect(normalizeTagName("برنامه‌نویسی")).toBe("برنامه‌نویسی");
  });

  it("applies NFKC", () => {
    expect(normalizeTagName("ﻻ")).toBe("لا");
  });
});

describe("tagKey", () => {
  it("lowercases and keeps the symbols", () => {
    expect(tagKey("React")).toBe("react");
    expect(tagKey("C#")).toBe("c#");
    expect(tagKey("C++")).toBe("c++");
    expect(tagKey(".NET")).toBe(".net");
  });

  it("turns spaces, half-spaces, underscores and hyphens into one hyphen", () => {
    expect(tagKey("ری‌اکت")).toBe("ری-اکت");
    expect(tagKey("a_b c--d")).toBe("a-b-c-d");
    expect(tagKey("  --سلام--  ")).toBe("سلام");
  });

  it("gives one key to a half-space and to a space", () => {
    expect(tagKey("برنامه‌نویسی")).toBe("برنامه-نویسی");
    expect(tagKey("برنامه نویسی")).toBe("برنامه-نویسی");
    expect(tagKey("برنامه‌نویسی")).toBe(tagKey("برنامه نویسی"));
  });

  it("uses Latin digits", () => {
    expect(tagKey("برچسب ۲")).toBe("برچسب-2");
    expect(tagKey("نسخه ٤")).toBe("نسخه-4");
  });

  it("removes the tatweel and the Arabic diacritics", () => {
    expect(tagKey("سلامـ")).toBe("سلام");
    expect(tagKey("مُهمّ")).toBe("مهم");
  });

  it("never starts or ends with a hyphen", () => {
    expect(tagKey(" - a - ")).toBe("a");
  });
});

describe("isValidTagName", () => {
  it("accepts a name with a letter or a digit", () => {
    expect(isValidTagName("C")).toBe(true);
    expect(isValidTagName("۴")).toBe(true);
    expect(isValidTagName("ری‌اکت")).toBe(true);
  });

  it("rejects an empty name and a name of symbols only", () => {
    expect(isValidTagName("")).toBe(false);
    expect(isValidTagName("!!!")).toBe(false);
    expect(isValidTagName("---")).toBe(false);
  });

  it("rejects a name longer than the limit", () => {
    expect(isValidTagName("a".repeat(TAG_NAME_MAX_LENGTH))).toBe(true);
    expect(isValidTagName("a".repeat(TAG_NAME_MAX_LENGTH + 1))).toBe(false);
  });
});

describe("parseTagInput", () => {
  it("splits on both commas", () => {
    expect(parseTagInput("ری‌اکت، نکست,ویو")).toEqual(["ری‌اکت", "نکست", "ویو"]);
  });

  it("drops empty and invalid parts", () => {
    expect(parseTagInput("a,,b, !!! ")).toEqual(["a", "b"]);
  });

  it("returns nothing for an empty input", () => {
    expect(parseTagInput("   ")).toEqual([]);
  });
});

describe("dedupeTagNames", () => {
  it("keeps one name per key and the first spelling", () => {
    expect(dedupeTagNames(["React", " react ", "C#"])).toEqual([
      { key: "react", name: "React" },
      { key: "c#", name: "C#" },
    ]);
  });

  it("treats two spellings of one key as one tag", () => {
    expect(dedupeTagNames(["ری‌اکت", "ری-اکت"])).toEqual([
      { key: "ری-اکت", name: "ری‌اکت" },
    ]);
  });

  it("drops an invalid name", () => {
    expect(dedupeTagNames(["!!!", "ری‌اکت"])).toEqual([
      { key: "ری-اکت", name: "ری‌اکت" },
    ]);
  });
});
