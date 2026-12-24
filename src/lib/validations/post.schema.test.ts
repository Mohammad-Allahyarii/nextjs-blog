import { describe, expect, it } from "vitest";

import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_EXCERPT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import {
  POST_COVER_URL_MAX_LENGTH,
  POST_MAX_TAGS,
  POST_SLUG_MAX_LENGTH,
  POST_TITLE_MAX_LENGTH,
  POST_TITLE_MIN_LENGTH,
} from "@/src/lib/constants/post.constants";
import {
  deletePostInputSchema,
  postCategoryIdSchema,
  postCoverImageSchema,
  postExcerptSchema,
  postIdSchema,
  postInputSchema,
  postIntentSchema,
  postListParamsSchema,
  postSlugSchema,
  postTagNamesSchema,
  postTitleSchema,
} from "@/src/lib/validations/post.schema";

const TITLE_REQUIRED = "عنوان مقاله را وارد کنید.";
const TITLE_MIN = "عنوان مقاله باید دست‌کم ۳ نویسه باشد.";
const TITLE_MAX = "عنوان مقاله نباید بیشتر از ۱۲۰ نویسه باشد.";
const TITLE_INVALID = "عنوان مقاله شامل نویسه‌های نامعتبر است.";
const SLUG_MAX = "آدرس مقاله نباید بیشتر از ۸۰ نویسه باشد.";
const SLUG_PATTERN_MESSAGE =
  "آدرس مقاله فقط می‌تواند شامل حروف لاتین کوچک، عدد و خط تیره باشد.";
const EXCERPT_MAX = "خلاصه‌ی مقاله نباید بیشتر از ۱۶۰ نویسه باشد.";
const CATEGORY_INVALID = "دسته‌بندی انتخاب‌شده معتبر نیست.";
const TAGS_INVALID = "برچسب‌های انتخاب‌شده معتبر نیستند.";
const TAGS_MAX = "حداکثر ۸ برچسب می‌توانید انتخاب کنید.";
const INTENT_INVALID = "عملیات درخواستی معتبر نیست.";
const COVER_INVALID = "تصویر شاخص معتبر نیست. لطفاً دوباره آپلود کنید.";
const COVER_URL =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg";

type SafeResult =
  | { success: true }
  | { success: false; error: { issues: Array<{ message: string }> } };

function failureMessage(result: SafeResult): string | undefined {
  if (result.success) {
    throw new Error("expected the schema to reject the value");
  }

  return result.error.issues[0]?.message;
}

describe("post constants", () => {
  it("keeps the literal limits used in the Persian messages", () => {
    expect(POST_TITLE_MIN_LENGTH).toBe(3);
    expect(POST_TITLE_MAX_LENGTH).toBe(120);
    expect(POST_SLUG_MAX_LENGTH).toBe(80);
    expect(POST_EXCERPT_MAX_LENGTH).toBe(160);
    expect(POST_MAX_TAGS).toBe(8);
  });
});

describe("postTitleSchema", () => {
  it("accepts a normal Persian title", () => {
    expect(postTitleSchema.parse("عنوان مقاله")).toBe("عنوان مقاله");
  });

  it("trims the value and collapses repeated spaces", () => {
    expect(postTitleSchema.parse("  عنوان    مقاله  ")).toBe("عنوان مقاله");
  });

  it("turns tabs and line breaks into single spaces", () => {
    expect(postTitleSchema.parse("عنوان\n\tمقاله")).toBe("عنوان مقاله");
  });

  it("rejects a title shorter than the minimum", () => {
    expect(failureMessage(postTitleSchema.safeParse("ab"))).toBe(TITLE_MIN);
  });

  it("rejects a title longer than the maximum", () => {
    expect(
      failureMessage(postTitleSchema.safeParse("a".repeat(POST_TITLE_MAX_LENGTH + 1))),
    ).toBe(TITLE_MAX);
  });

  it("rejects an embedded control character", () => {
    expect(failureMessage(postTitleSchema.safeParse("a\u0000b"))).toBe(TITLE_INVALID);
  });

  it("rejects a value that is not a string", () => {
    expect(failureMessage(postTitleSchema.safeParse(123))).toBe(TITLE_REQUIRED);
  });
});

describe("postSlugSchema", () => {
  it("treats an empty string as not provided", () => {
    expect(postSlugSchema.parse("")).toBeUndefined();
  });

  it("treats a missing value as not provided", () => {
    expect(postSlugSchema.parse(undefined)).toBeUndefined();
  });

  it("normalizes a typed slug", () => {
    expect(postSlugSchema.parse("My Post_1")).toBe("my-post-1");
  });

  it("rejects a non-Latin slug", () => {
    expect(failureMessage(postSlugSchema.safeParse("سلام-دنیا"))).toBe(
      SLUG_PATTERN_MESSAGE,
    );
  });

  it("rejects a slug longer than the maximum", () => {
    expect(
      failureMessage(postSlugSchema.safeParse("a".repeat(POST_SLUG_MAX_LENGTH + 1))),
    ).toBe(SLUG_MAX);
  });

  it("rejects a slug with no usable characters", () => {
    expect(failureMessage(postSlugSchema.safeParse("!!!"))).toBe(SLUG_PATTERN_MESSAGE);
  });
});

describe("postExcerptSchema", () => {
  it("treats an empty string as not provided", () => {
    expect(postExcerptSchema.parse("")).toBeUndefined();
  });

  it("accepts a normal excerpt", () => {
    expect(postExcerptSchema.parse("خلاصه‌ی کوتاه")).toBe("خلاصه‌ی کوتاه");
  });

  it("accepts an excerpt exactly at the maximum", () => {
    const value = "a".repeat(POST_EXCERPT_MAX_LENGTH);

    expect(postExcerptSchema.parse(value)).toBe(value);
  });

  it("rejects an excerpt longer than the maximum", () => {
    expect(
      failureMessage(
        postExcerptSchema.safeParse("a".repeat(POST_EXCERPT_MAX_LENGTH + 1)),
      ),
    ).toBe(EXCERPT_MAX);
  });
});

describe("postCoverImageSchema", () => {
  it("treats an empty string and a missing value as not provided", () => {
    expect(postCoverImageSchema.parse("")).toBeUndefined();
    expect(postCoverImageSchema.parse(undefined)).toBeUndefined();
  });

  it("keeps a provided cover image url", () => {
    expect(postCoverImageSchema.parse(COVER_URL)).toBe(COVER_URL);
  });

  it("rejects a url longer than the maximum", () => {
    expect(
      failureMessage(
        postCoverImageSchema.safeParse("a".repeat(POST_COVER_URL_MAX_LENGTH + 1)),
      ),
    ).toBe(COVER_INVALID);
  });
});

describe("postCategoryIdSchema", () => {
  it("maps an empty string and a missing value to null", () => {
    expect(postCategoryIdSchema.parse("")).toBeNull();
    expect(postCategoryIdSchema.parse(undefined)).toBeNull();
  });

  it("parses a numeric string", () => {
    expect(postCategoryIdSchema.parse("5")).toBe(5);
  });

  it("rejects values that are not positive integer ids", () => {
    for (const value of ["abc", "0", "-1", "99999999999"] as const) {
      expect(failureMessage(postCategoryIdSchema.safeParse(value))).toBe(
        CATEGORY_INVALID,
      );
    }
  });
});

describe("postTagNamesSchema", () => {
  it("normalizes the names and keeps one per key", () => {
    expect(
      postTagNamesSchema.parse(["  React ", "react", "Next.js"]),
    ).toEqual([
      { key: "react", name: "React" },
      { key: "next.js", name: "Next.js" },
    ]);
  });

  it("uses the Persian letters and the Latin digits of the key", () => {
    expect(postTagNamesSchema.parse(["كوكو ۲"])).toEqual([
      { key: "کوکو-2", name: "کوکو ۲" },
    ]);
  });

  it("accepts an empty selection", () => {
    expect(postTagNamesSchema.parse([])).toEqual([]);
  });

  it("rejects more than the maximum number of tags", () => {
    const names = Array.from(
      { length: POST_MAX_TAGS + 1 },
      (_, index) => `برچسب ${index + 1}`,
    );

    expect(failureMessage(postTagNamesSchema.safeParse(names))).toBe(TAGS_MAX);
  });

  it("rejects a name without a letter or a digit", () => {
    expect(failureMessage(postTagNamesSchema.safeParse(["!!!"]))).toBe(
      TAGS_INVALID,
    );
  });
});

describe("postIntentSchema", () => {
  it("accepts both supported intents", () => {
    expect(postIntentSchema.parse("draft")).toBe("draft");
    expect(postIntentSchema.parse("submit")).toBe("submit");
  });

  it("rejects any other intent", () => {
    expect(failureMessage(postIntentSchema.safeParse("publish"))).toBe(INTENT_INVALID);
  });
});

describe("postIdSchema", () => {
  it("accepts a positive integer id", () => {
    expect(postIdSchema.parse(5)).toBe(5);
    expect(postIdSchema.parse("5")).toBe(5);
  });

  it("rejects values that are not positive integers", () => {
    for (const value of ["", "0", "-1", "1.5", "abc"] as const) {
      expect(postIdSchema.safeParse(value).success).toBe(false);
    }
  });

  it("rejects a non-positive id in the delete input", () => {
    expect(deletePostInputSchema.safeParse({ id: 0 }).success).toBe(false);
    expect(deletePostInputSchema.safeParse({ id: "5" }).success).toBe(true);
  });
});

describe("postInputSchema", () => {
  const INPUT_WITHOUT_COVER = {
    title: "عنوان مقاله",
    slug: "my-post",
    excerpt: "خلاصه‌ی مقاله",
    content: "متن مقاله",
    categoryId: "5",
    tagNames: ["React", "Next.js"],
    intent: "submit",
  };

  const VALID_INPUT = { ...INPUT_WITHOUT_COVER, coverImage: COVER_URL };

  it("parses a complete valid input", () => {
    expect(postInputSchema.parse(VALID_INPUT)).toEqual({
      title: "عنوان مقاله",
      slug: "my-post",
      excerpt: "خلاصه‌ی مقاله",
      content: "متن مقاله",
      coverImage: COVER_URL,
      categoryId: 5,
      tagNames: [
        { key: "react", name: "React" },
        { key: "next.js", name: "Next.js" },
      ],
      intent: "submit",
    });
  });

  it("parses an input without a cover image", () => {
    expect(postInputSchema.parse(INPUT_WITHOUT_COVER)).toEqual({
      title: "عنوان مقاله",
      slug: "my-post",
      excerpt: "خلاصه‌ی مقاله",
      content: "متن مقاله",
      categoryId: 5,
      tagNames: [
        { key: "react", name: "React" },
        { key: "next.js", name: "Next.js" },
      ],
      intent: "submit",
    });
  });

  it("reports every failing field by name", () => {
    const result = postInputSchema.safeParse({
      title: "ab",
      slug: "!!!",
      excerpt: "a".repeat(POST_EXCERPT_MAX_LENGTH + 1),
      content: "",
      categoryId: "abc",
      tagNames: ["!!!"],
      intent: "publish",
    });

    expect(result.success).toBe(false);

    if (result.success) {
      throw new Error("expected the input to be rejected");
    }

    const fields = result.error.issues.map((issue) => issue.path[0]);

    expect(fields).toEqual(
      expect.arrayContaining([
        "title",
        "slug",
        "excerpt",
        "content",
        "categoryId",
        "tagNames",
        "intent",
      ]),
    );
  });
});

describe("postListParamsSchema", () => {
  it("keeps a valid filter set", () => {
    expect(
      postListParamsSchema.parse({ q: " react ", page: "2", status: "DRAFT" }),
    ).toEqual({ q: "react", page: 2, status: PostStatus.DRAFT });
  });

  it("drops a status that is not in the enum", () => {
    expect(postListParamsSchema.parse({ status: "UNKNOWN" }).status).toBeUndefined();
  });

  it("drops a search term that is too long", () => {
    expect(postListParamsSchema.parse({ q: "a".repeat(101) }).q).toBeUndefined();
  });

  it("falls back to the first page for invalid page values", () => {
    expect(postListParamsSchema.parse({ page: "abc" }).page).toBe(1);
    expect(postListParamsSchema.parse({ page: 0 }).page).toBe(1);
    expect(postListParamsSchema.parse({ page: 10001 }).page).toBe(1);
  });

  it("uses the first value of a repeated query parameter", () => {
    const parsed = postListParamsSchema.parse({
      q: ["first", "second"],
      page: ["3", "9"],
      status: ["DRAFT", "PUBLISHED"],
    });

    expect(parsed).toEqual({
      q: "first",
      page: 3,
      status: PostStatus.DRAFT,
    });
  });

  it("never throws for a query without filters", () => {
    const parsed = postListParamsSchema.parse({});

    expect(parsed.page).toBe(1);
    expect(parsed.q).toBeUndefined();
    expect(parsed.status).toBeUndefined();
  });
});
