import { describe, expect, it } from "vitest";

import { POST_EXCERPT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import { POST_MESSAGES } from "@/src/lib/constants/post-messages.constants";
import { POST_COVER_URL_MAX_LENGTH } from "@/src/lib/constants/post.constants";
import {
  formDataToPostInput,
  mapPostFieldErrors,
} from "@/src/lib/utils/post-form";
import {
  postInputSchema,
  updatePostInputSchema,
} from "@/src/lib/validations/post.schema";

function buildFormData(fields: Record<string, string | string[]>): FormData {
  const formData = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      formData.append(key, item);
    }
  }

  return formData;
}

const COVER_URL =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg";

const VALID_INPUT = {
  title: "عنوان مقاله",
  slug: "my-slug",
  excerpt: "خلاصه‌ی مقاله",
  content: "متن مقاله",
  categoryId: "3",
  tagNames: ["ری‌اکت", "نکست"],
  intent: "draft",
};

describe("formDataToPostInput", () => {
  it("reads the post fields and the intent from the form", () => {
    const formData = buildFormData({
      title: "عنوان مقاله",
      slug: "my-slug",
      excerpt: "خلاصه‌ی مقاله",
      content: "متن مقاله",
      coverImage: COVER_URL,
      categoryId: "3",
      tagNames: ["ری‌اکت", "نکست"],
      intent: "submit",
      id: "9",
    });

    expect(formDataToPostInput(formData)).toEqual({
      title: "عنوان مقاله",
      slug: "my-slug",
      excerpt: "خلاصه‌ی مقاله",
      content: "متن مقاله",
      coverImage: COVER_URL,
      categoryId: "3",
      tagNames: ["ری‌اکت", "نکست"],
      intent: "submit",
    });
  });

  it("turns a missing title and content into empty strings and the rest into null", () => {
    expect(formDataToPostInput(buildFormData({}))).toEqual({
      title: "",
      slug: null,
      excerpt: null,
      content: "",
      coverImage: null,
      categoryId: null,
      tagNames: [],
      intent: null,
    });
  });

  it("keeps every tag name in the submitted order", () => {
    const formData = buildFormData({ tagNames: ["ویو", "نکست", "ری‌اکت"] });

    expect(formDataToPostInput(formData).tagNames).toEqual([
      "ویو",
      "نکست",
      "ری‌اکت",
    ]);
  });
});

describe("mapPostFieldErrors", () => {
  it("maps each invalid field to its schema message", () => {
    const result = postInputSchema.safeParse({
      ...VALID_INPUT,
      title: "",
      excerpt: "a".repeat(POST_EXCERPT_MAX_LENGTH + 1),
      categoryId: "abc",
      tagNames: [
        "یک",
        "دو",
        "سه",
        "چهار",
        "پنج",
        "شش",
        "هفت",
        "هشت",
        "نه",
      ],
    });

    if (result.success) throw new Error("expected the input to be invalid");

    const fieldErrors = mapPostFieldErrors(result.error);

    expect(fieldErrors.title).toBe(
      "عنوان مقاله باید دست‌کم ۳ نویسه باشد.",
    );
    expect(fieldErrors.excerpt).toBe(
      "خلاصه‌ی مقاله نباید بیشتر از ۱۶۰ نویسه باشد.",
    );
    expect(fieldErrors.categoryId).toBe(POST_MESSAGES.categoryInvalid);
    expect(fieldErrors.tagNames).toBe("حداکثر ۸ برچسب می‌توانید انتخاب کنید.");
    expect(Object.keys(fieldErrors).sort()).toEqual([
      "categoryId",
      "excerpt",
      "tagNames",
      "title",
    ]);
  });

  it("keeps the cover image message", () => {
    const result = postInputSchema.safeParse({
      ...VALID_INPUT,
      coverImage: "a".repeat(POST_COVER_URL_MAX_LENGTH + 1),
    });

    if (result.success) throw new Error("expected the input to be invalid");

    expect(mapPostFieldErrors(result.error).coverImage).toBe(
      POST_MESSAGES.coverImageInvalid,
    );
  });

  it("keeps only the first message of a field with several issues", () => {
    const result = postInputSchema.safeParse({
      ...VALID_INPUT,
      excerpt: `${"a".repeat(POST_EXCERPT_MAX_LENGTH)}\u0000`,
    });

    if (result.success) throw new Error("expected the input to be invalid");

    const excerptIssues = result.error.issues.filter(
      (issue) => issue.path[0] === "excerpt",
    );
    const fieldErrors = mapPostFieldErrors(result.error);

    expect(excerptIssues.length).toBeGreaterThan(1);
    expect(fieldErrors.excerpt).toBe(excerptIssues[0]?.message);
  });

  it("ignores an issue of a field that is not part of the editor", () => {
    const result = updatePostInputSchema.safeParse({
      ...VALID_INPUT,
      id: "abc",
    });

    if (result.success) throw new Error("expected the input to be invalid");

    expect(result.error.issues.every((issue) => issue.path[0] === "id")).toBe(
      true,
    );
    expect(mapPostFieldErrors(result.error)).toEqual({});
  });
});
