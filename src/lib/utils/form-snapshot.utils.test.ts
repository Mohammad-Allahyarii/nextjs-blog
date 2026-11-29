import { describe, expect, it } from "vitest";

import { serializeFormSnapshot } from "@/src/lib/utils/form-snapshot.utils";

function form(entries: readonly [string, string][]): FormData {
  const formData = new FormData();

  for (const [key, value] of entries) {
    formData.append(key, value);
  }

  return formData;
}

describe("serializeFormSnapshot", () => {
  it("returns the same snapshot for the same entries", () => {
    const first = form([
      ["title", "عنوان"],
      ["content", "متن"],
    ]);
    const second = form([
      ["title", "عنوان"],
      ["content", "متن"],
    ]);

    expect(serializeFormSnapshot(first)).toBe(serializeFormSnapshot(second));
  });

  it("changes when a value changes", () => {
    const before = form([["title", "عنوان"]]);
    const after = form([["title", "عنوان دیگر"]]);

    expect(serializeFormSnapshot(before)).not.toBe(
      serializeFormSnapshot(after),
    );
  });

  it("changes when a field is added or removed", () => {
    const withExcerpt = form([
      ["title", "عنوان"],
      ["excerpt", "چکیده"],
    ]);
    const withoutExcerpt = form([["title", "عنوان"]]);

    expect(serializeFormSnapshot(withExcerpt)).not.toBe(
      serializeFormSnapshot(withoutExcerpt),
    );
  });

  it("ignores file values", () => {
    const withFile = form([["title", "عنوان"]]);
    withFile.append("cover", new File(["image"], "cover.png"));

    const withoutFile = form([["title", "عنوان"]]);

    expect(serializeFormSnapshot(withFile)).toBe(
      serializeFormSnapshot(withoutFile),
    );
  });

  it("keeps repeated keys in their order", () => {
    const twoThenOne = form([
      ["tagIds", "2"],
      ["tagIds", "1"],
    ]);
    const oneThenTwo = form([
      ["tagIds", "1"],
      ["tagIds", "2"],
    ]);

    const snapshot = serializeFormSnapshot(twoThenOne);

    expect(snapshot).not.toBe(serializeFormSnapshot(oneThenTwo));
    expect(snapshot.indexOf('["tagIds","2"]')).toBeLessThan(
      snapshot.indexOf('["tagIds","1"]'),
    );
  });
});
