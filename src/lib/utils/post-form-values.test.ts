import { describe, expect, it } from "vitest";

import {
  isPostFormDirty,
  normalizePostFormText,
  readPostFormValues,
  type PostFormValues,
} from "@/src/lib/utils/post-form-values.utils";

function values(overrides: Partial<PostFormValues> = {}): PostFormValues {
  return {
    title: "عنوان",
    slug: "slug",
    excerpt: "چکیده",
    content: "متن",
    categoryId: "1",
    coverImage: "https://res.cloudinary.com/demo/image/upload/v1/blog/u/cover.jpg",
    tagIds: [2, 3],
    ...overrides,
  };
}

describe("normalizePostFormText", () => {
  it("normalizes line endings and trailing whitespace", () => {
    expect(normalizePostFormText("a  \r\nb\t  \n\n")).toBe("a\nb");
  });
});

describe("readPostFormValues", () => {
  it("coerces tags and ignores non-numeric values", () => {
    const formData = new FormData();
    formData.append("title", "t");
    formData.append("tagIds", "2");
    formData.append("tagIds", "x");

    expect(readPostFormValues(formData).tagIds).toEqual([2]);
  });
});

describe("isPostFormDirty", () => {
  it("is false for identical values", () => {
    expect(isPostFormDirty(values(), values())).toBe(false);
  });

  it("is true when the title changes", () => {
    expect(isPostFormDirty(values({ title: "دیگر" }), values())).toBe(true);
  });

  it("is true when the content changes", () => {
    expect(isPostFormDirty(values({ content: "دیگر" }), values())).toBe(true);
  });

  it("ignores trailing whitespace and line endings in content", () => {
    expect(
      isPostFormDirty(
        values({ content: "متن  \r\n" }),
        values({ content: "متن" }),
      ),
    ).toBe(false);
  });

  it("is false when tags are reordered", () => {
    expect(
      isPostFormDirty(values({ tagIds: [3, 2] }), values({ tagIds: [2, 3] })),
    ).toBe(false);
  });

  it("is true when a tag is added", () => {
    expect(
      isPostFormDirty(values({ tagIds: [2, 3, 4] }), values({ tagIds: [2, 3] })),
    ).toBe(true);
  });

  it("is true when the cover changes", () => {
    expect(
      isPostFormDirty(
        values({ coverImage: "https://res.cloudinary.com/demo/image/upload/v1/blog/u/other.jpg" }),
        values(),
      ),
    ).toBe(true);
  });

  it("becomes clean again after a change is reverted", () => {
    const initial = values();
    const changed = values({ title: "دیگر" });
    const reverted = values();

    expect(isPostFormDirty(changed, initial)).toBe(true);
    expect(isPostFormDirty(reverted, initial)).toBe(false);
  });
});
