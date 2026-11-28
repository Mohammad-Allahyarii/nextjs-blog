import { describe, expect, it } from "vitest";

import {
  insertAtSelection,
  prefixSelectedLines,
  wrapSelection,
  type EditState,
} from "@/src/lib/utils/markdown-editing.utils";

function state(
  value: string,
  selectionStart: number,
  selectionEnd: number,
): EditState {
  return { value, selectionStart, selectionEnd };
}

describe("wrapSelection", () => {
  it("wraps a non-empty selection and selects the wrapped text", () => {
    const result = wrapSelection(state("سلام دنیا", 0, 4), "**", "**", "x");

    expect(result).toEqual({
      value: "**سلام** دنیا",
      selectionStart: 2,
      selectionEnd: 6,
    });
  });

  it("inserts the placeholder at an empty selection and selects it", () => {
    const result = wrapSelection(state("سلام", 4, 4), "**", "**", "x");

    expect(result).toEqual({
      value: "سلام**x**",
      selectionStart: 6,
      selectionEnd: 7,
    });
  });

  it("wraps a selection that covers the whole value", () => {
    const result = wrapSelection(state("متن", 0, 3), "[", "](https://)", "متن پیوند");

    expect(result).toEqual({
      value: "[متن](https://)",
      selectionStart: 1,
      selectionEnd: 4,
    });
  });

  it("uses the same range for a reversed selection", () => {
    const result = wrapSelection(state("abcdef", 4, 1), "**", "**", "x");

    expect(result).toEqual({
      value: "a**bcd**ef",
      selectionStart: 3,
      selectionEnd: 6,
    });
  });

  it("clamps a selection that is out of range", () => {
    const result = wrapSelection(state("abc", -5, 99), "**", "**", "x");

    expect(result).toEqual({
      value: "**abc**",
      selectionStart: 2,
      selectionEnd: 5,
    });
  });

  it("puts an out-of-range empty selection at the end of the value", () => {
    const result = wrapSelection(state("abc", 99, 99), "`", "`", "کد");

    expect(result).toEqual({
      value: "abc`کد`",
      selectionStart: 4,
      selectionEnd: 6,
    });
  });
});

describe("insertAtSelection", () => {
  it("inserts text at the caret and moves the caret after it", () => {
    const result = insertAtSelection(state("سلام دنیا", 4, 4), "!");

    expect(result).toEqual({
      value: "سلام! دنیا",
      selectionStart: 5,
      selectionEnd: 5,
    });
  });

  it("replaces a non-empty selection", () => {
    const result = insertAtSelection(state("abcdef", 1, 4), "XY");

    expect(result).toEqual({
      value: "aXYef",
      selectionStart: 3,
      selectionEnd: 3,
    });
  });

  it("inserts at the very start", () => {
    expect(insertAtSelection(state("abc", 0, 0), "x")).toEqual({
      value: "xabc",
      selectionStart: 1,
      selectionEnd: 1,
    });
  });

  it("inserts at the very end", () => {
    expect(insertAtSelection(state("abc", 3, 3), "x")).toEqual({
      value: "abcx",
      selectionStart: 4,
      selectionEnd: 4,
    });
  });

  it("handles a reversed selection", () => {
    expect(insertAtSelection(state("abcdef", 4, 1), "-")).toEqual({
      value: "a-ef",
      selectionStart: 2,
      selectionEnd: 2,
    });
  });

  it("clamps a selection that is out of range", () => {
    expect(insertAtSelection(state("abc", -10, 99), "!")).toEqual({
      value: "!",
      selectionStart: 1,
      selectionEnd: 1,
    });
  });

  it("keeps Persian text intact", () => {
    expect(insertAtSelection(state("سلام", 4, 4), " دنیا")).toEqual({
      value: "سلام دنیا",
      selectionStart: 9,
      selectionEnd: 9,
    });
  });
});

describe("prefixSelectedLines", () => {
  it("prefixes every non-empty line of a multi-line selection", () => {
    const result = prefixSelectedLines(state("یک\nدو", 0, 5), "- ");

    expect(result).toEqual({
      value: "- یک\n- دو",
      selectionStart: 0,
      selectionEnd: 9,
    });
  });

  it("removes the prefix when every non-empty line already has it", () => {
    const result = prefixSelectedLines(state("- یک\n- دو", 0, 9), "- ");

    expect(result).toEqual({
      value: "یک\nدو",
      selectionStart: 0,
      selectionEnd: 5,
    });
  });

  it("adds the prefix to the lines that miss it without doubling it", () => {
    const result = prefixSelectedLines(state("- یک\nدو", 0, 7), "- ");

    expect(result).toEqual({
      value: "- یک\n- دو",
      selectionStart: 0,
      selectionEnd: 9,
    });
  });

  it("leaves empty lines unchanged", () => {
    const result = prefixSelectedLines(state("یک\n\nدو", 0, 6), "- ");

    expect(result).toEqual({
      value: "- یک\n\n- دو",
      selectionStart: 0,
      selectionEnd: 10,
    });
  });

  it("expands a partial selection to whole lines", () => {
    const result = prefixSelectedLines(state("متن اول\nمتن دوم", 2, 3), "- ");

    expect(result).toEqual({
      value: "- متن اول\nمتن دوم",
      selectionStart: 0,
      selectionEnd: 9,
    });
  });

  it("does not pull in the next line when the selection ends at a line break", () => {
    const result = prefixSelectedLines(state("یک\nدو", 0, 2), "- ");

    expect(result).toEqual({
      value: "- یک\nدو",
      selectionStart: 0,
      selectionEnd: 4,
    });
  });

  it("prefixes a Persian heading", () => {
    const result = prefixSelectedLines(state("عنوان", 0, 5), "## ");

    expect(result).toEqual({
      value: "## عنوان",
      selectionStart: 0,
      selectionEnd: 8,
    });
  });

  it("uses the same range for a reversed selection", () => {
    const result = prefixSelectedLines(state("یک\nدو", 5, 0), "> ");

    expect(result).toEqual({
      value: "> یک\n> دو",
      selectionStart: 0,
      selectionEnd: 9,
    });
  });

  it("inserts the prefix when the range has no non-empty line", () => {
    const result = prefixSelectedLines(state("\n\n", 1, 1), "- ");

    expect(result).toEqual({
      value: "\n- \n",
      selectionStart: 3,
      selectionEnd: 3,
    });
  });

  it("clamps a selection that is out of range", () => {
    const result = prefixSelectedLines(state("یک", 50, 50), "- ");

    expect(result).toEqual({
      value: "- یک",
      selectionStart: 0,
      selectionEnd: 4,
    });
  });
});
