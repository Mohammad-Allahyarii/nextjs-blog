import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import TagPicker, {
  addTypedTags,
  filterTagOptions,
  getPendingTag,
  getTagInputProblem,
  isTagQueryInvalid,
  TAG_DUPLICATE_MESSAGE,
  TAG_INVALID_MESSAGE,
  type SelectedTag,
} from "@/src/components/dashboard/posts/tag-picker";

const OPTIONS = [{ name: "ری‌اکت" }, { name: "نکست" }, { name: "React" }];

function render(
  options: readonly { name: string }[] = OPTIONS,
  defaultSelected: readonly string[] = [],
  maxSelected = 8,
  error?: string,
): string {
  return renderToStaticMarkup(
    createElement(TagPicker, {
      options,
      defaultSelected,
      maxSelected,
      error,
    }),
  );
}

function hiddenTagInput(html: string, name: string): string {
  const match = new RegExp(
    `<input[^>]*name="tagNames"[^>]*value="${name}"[^>]*>`,
  ).exec(html);

  if (match === null) {
    throw new Error(`expected the hidden tag input for ${name}`);
  }

  return match[0];
}

function combobox(html: string): string {
  const match = /<input[^>]*role="combobox"[^>]*>/.exec(html);

  if (match === null) {
    throw new Error("expected the tag combobox");
  }

  return match[0];
}

describe("TagPicker", () => {
  it("renders the selected tags as chips with hidden tagNames inputs", () => {
    const html = render(OPTIONS, ["ری‌اکت"]);

    expect(hiddenTagInput(html, "ری‌اکت")).toContain('type="hidden"');
    expect(html).toContain("ری‌اکت");
    expect(html).toContain('aria-label="حذف برچسب ری‌اکت"');
    expect(html).not.toContain('value="نکست"');
  });

  it("shows a tag of the post even when it is not a suggestion", () => {
    const html = render(OPTIONS, ["برچسب کهنه"]);

    expect(hiddenTagInput(html, "برچسب کهنه")).toContain('type="hidden"');
    expect(html).toContain("1 / 8");
  });

  it("renders the filter field with placeholder and collapsed listbox", () => {
    const html = render();

    expect(combobox(html)).toContain('placeholder="افزودن برچسب..."');
    expect(combobox(html)).toContain('aria-expanded="false"');
    expect(combobox(html)).toContain('aria-autocomplete="list"');
  });

  it("keeps the combobox usable without any suggestion", () => {
    const html = render([]);

    expect(combobox(html)).toContain('placeholder="افزودن برچسب..."');
    expect(html).toContain("0 / 8");
  });

  it("counts the selection", () => {
    expect(render(OPTIONS, ["ری‌اکت"])).toContain("1 / 8");
  });

  it("disables the filter field at the limit", () => {
    const html = render(OPTIONS, ["ری‌اکت"], 1);

    expect(combobox(html)).toContain(' disabled=""');
    expect(html).toContain("1 / 1");
  });

  it("keeps the filter field enabled below the limit", () => {
    expect(combobox(render(OPTIONS, ["ری‌اکت"], 2))).not.toContain(
      ' disabled=""',
    );
  });

  it("shows the error text", () => {
    expect(
      render(OPTIONS, [], 8, "حداکثر ۸ برچسب می‌توانید انتخاب کنید."),
    ).toContain("حداکثر ۸ برچسب می‌توانید انتخاب کنید.");
  });

  it("does not repeat a selected tag that is also a suggestion", () => {
    const html = render(OPTIONS, ["React"]);

    expect(html.match(/name="tagNames"/g)).toHaveLength(1);
  });

  it("shows the add button next to the field", () => {
    const html = render();

    expect(html).toContain('type="button"');
    expect(html).toContain("افزودن</button>");
    // The button must not submit the post form on its own.
    expect(html).not.toContain('type="submit"');
  });

  it("disables the add button while the field is empty", () => {
    const html = render();
    const button = /<button[^>]*>افزودن<\/button>/.exec(html)?.[0] ?? "";

    expect(button).toContain(' disabled=""');
  });

  it("shows the helper text under the field", () => {
    expect(render()).toContain(
      "برچسب دلخواهت را بنویس و Enter بزن. پیشنهادها اختیاری‌اند.",
    );
  });

  it("disables the add button at the limit", () => {
    const html = render(OPTIONS, ["ری‌اکت"], 1);
    const button = /<button[^>]*>افزودن<\/button>/.exec(html)?.[0] ?? "";

    expect(button).toContain(' disabled=""');
  });
});

describe("isTagQueryInvalid", () => {
  it("accepts an empty field", () => {
    expect(isTagQueryInvalid("  ")).toBe(false);
  });

  it("accepts a usable name", () => {
    expect(isTagQueryInvalid("ری‌اکت")).toBe(false);
  });

  it("rejects text without a letter or a digit", () => {
    expect(isTagQueryInvalid("!!!")).toBe(true);
  });
});

describe("getTagInputProblem", () => {
  const none: SelectedTag[] = [];

  it("reports nothing for an empty field", () => {
    expect(getTagInputProblem(none, "")).toBeNull();
  });

  it("reports an invalid name", () => {
    expect(getTagInputProblem(none, "...")).toBe(TAG_INVALID_MESSAGE);
  });

  it("reports a name that is already selected", () => {
    expect(getTagInputProblem(addTypedTags(none, ["React"], 8), "react")).toBe(
      TAG_DUPLICATE_MESSAGE,
    );
  });
});

describe("getPendingTag", () => {
  const none: SelectedTag[] = [];

  it("keeps a valid name for the submit", () => {
    expect(getPendingTag(none, " برچسب تازه ", 8)).toBe("برچسب تازه");
  });

  it("drops an invalid or repeated name", () => {
    expect(getPendingTag(none, "!!!", 8)).toBeNull();
    expect(getPendingTag(addTypedTags(none, ["React"], 8), "react", 8)).toBeNull();
  });

  it("drops the name at the limit", () => {
    expect(getPendingTag(addTypedTags(none, ["React"], 1), "CSS", 1)).toBeNull();
  });
});

describe("filterTagOptions", () => {
  const none: ReadonlySet<string> = new Set();

  it("returns every option for an empty query", () => {
    expect(filterTagOptions(OPTIONS, none, "").map((option) => option.name)).toEqual(
      ["ری‌اکت", "نکست", "React"],
    );
  });

  it("matches a Persian substring", () => {
    expect(
      filterTagOptions(OPTIONS, none, "نکست").map((option) => option.name),
    ).toEqual(["نکست"]);
  });

  it("compares through the key, so case and digits do not matter", () => {
    expect(
      filterTagOptions(OPTIONS, none, "REACT").map((option) => option.name),
    ).toEqual(["React"]);
  });

  it("trims the query", () => {
    expect(
      filterTagOptions(OPTIONS, none, "  ری  ").map((option) => option.name),
    ).toEqual(["ری‌اکت"]);
  });

  it("excludes the selected options by key", () => {
    expect(
      filterTagOptions(OPTIONS, new Set(["react"]), "").map(
        (option) => option.name,
      ),
    ).toEqual(["ری‌اکت", "نکست"]);
  });

  it("returns nothing when no name matches", () => {
    expect(filterTagOptions(OPTIONS, none, "svelte")).toEqual([]);
  });
});

describe("addTypedTags", () => {
  const none: SelectedTag[] = [];

  it("adds a valid name", () => {
    expect(addTypedTags(none, ["ری‌اکت"], 8)).toEqual([
      { key: "ری-اکت", name: "ری‌اکت" },
    ]);
  });

  it("keeps one tag per key", () => {
    expect(addTypedTags(none, ["React", "react", "REACT"], 8)).toEqual([
      { key: "react", name: "React" },
    ]);
  });

  it("skips a name without a letter or a digit", () => {
    expect(addTypedTags(none, ["!!!", "  "], 8)).toEqual([]);
  });

  it("stops at the limit", () => {
    expect(addTypedTags(none, ["یک", "دو", "سه"], 2)).toHaveLength(2);
  });

  it("does not add a selected tag again", () => {
    const selected = addTypedTags(none, ["React"], 8);

    expect(addTypedTags(selected, ["react"], 8)).toHaveLength(1);
  });
});
