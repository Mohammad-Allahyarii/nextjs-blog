import { describe, expect, it } from "vitest";

import { splitSearchHighlights } from "@/src/lib/utils/search-highlight.utils";

describe("splitSearchHighlights", () => {
  it("marks each search word and keeps the plain text around it", () => {
    expect(splitSearchHighlights("هنر نوشتن روزانه در خانه", ["نوشتن", "روزانه"])).toEqual([
      { text: "هنر ", highlighted: false },
      { text: "نوشتن", highlighted: true },
      { text: " ", highlighted: false },
      { text: "روزانه", highlighted: true },
      { text: " در خانه", highlighted: false },
    ]);
  });

  it("matches Latin words without caring about case", () => {
    expect(splitSearchHighlights("Learn React and react", ["REACT"])).toEqual([
      { text: "Learn ", highlighted: false },
      { text: "React", highlighted: true },
      { text: " and ", highlighted: false },
      { text: "react", highlighted: true },
    ]);
  });

  it("treats regex symbols and repeated words as plain text", () => {
    expect(splitSearchHighlights("C# و C#", ["C#", "C#"])).toEqual([
      { text: "C#", highlighted: true },
      { text: " و ", highlighted: false },
      { text: "C#", highlighted: true },
    ]);
  });

  it("prefers the longer word when two search words overlap", () => {
    expect(splitSearchHighlights("نوشتن", ["نوشت", "نوشتن"])).toEqual([
      { text: "نوشتن", highlighted: true },
    ]);
  });

  it("returns the whole text plain when nothing matches or there are no words", () => {
    expect(splitSearchHighlights("متن", ["دیگر"])).toEqual([
      { text: "متن", highlighted: false },
    ]);
    expect(splitSearchHighlights("متن", [])).toEqual([
      { text: "متن", highlighted: false },
    ]);
  });

  it("returns no segment for an empty text", () => {
    expect(splitSearchHighlights("", ["متن"])).toEqual([]);
  });
});
