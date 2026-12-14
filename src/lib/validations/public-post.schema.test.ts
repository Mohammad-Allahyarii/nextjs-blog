import { describe, expect, it } from "vitest";

import {
  publicPostListParamsSchema,
  publicPostSlugSchema,
  publicTagKeySchema,
} from "@/src/lib/validations/public-post.schema";

const VALID_SLUGS = ["a", "my-post-1"];

const INVALID_SLUGS = [
  "",
  "My-Post",
  "مقاله",
  "a--b",
  "-my-post",
  "my-post-",
  "../x",
  "a".repeat(81),
];

const INVALID_PAGES: [string, number][] = [
  ["0", 1],
  ["-1", 1],
  ["abc", 1],
  ["999999", 1],
];

describe("publicPostSlugSchema", () => {
  it.each(VALID_SLUGS)("accepts %s", (slug) => {
    expect(publicPostSlugSchema.safeParse(slug).success).toBe(true);
  });

  it.each(INVALID_SLUGS)("rejects %j", (slug) => {
    expect(publicPostSlugSchema.safeParse(slug).success).toBe(false);
  });

  it("rejects a missing or non-string param", () => {
    expect(publicPostSlugSchema.safeParse(undefined).success).toBe(false);
    expect(publicPostSlugSchema.safeParse(["my-post"]).success).toBe(false);
  });
});

describe("publicPostListParamsSchema", () => {
  it("reads a valid page number", () => {
    expect(publicPostListParamsSchema.parse({ page: "3" }).page).toBe(3);
    expect(publicPostListParamsSchema.parse({}).page).toBe(1);
  });

  it("accepts the first value of a repeated page parameter", () => {
    expect(publicPostListParamsSchema.parse({ page: ["2", "3"] }).page).toBe(2);
  });

  it.each(INVALID_PAGES)("falls back to page 1 for %s", (page, expected) => {
    expect(publicPostListParamsSchema.parse({ page }).page).toBe(expected);
  });

  it("trims the category and drops an empty one", () => {
    expect(publicPostListParamsSchema.parse({ category: " react " }).category).toBe(
      "react",
    );
    expect(
      publicPostListParamsSchema.parse({ category: "" }).category,
    ).toBeUndefined();
    expect(publicPostListParamsSchema.parse({}).category).toBeUndefined();
  });

  it("accepts the first value of a repeated category parameter", () => {
    expect(
      publicPostListParamsSchema.parse({ category: ["react", "css"] }).category,
    ).toBe("react");
  });

  it("keeps a long category, so the page answers it with not-found", () => {
    const long = "a".repeat(70);

    expect(publicPostListParamsSchema.parse({ category: long }).category).toBe(
      long,
    );
  });

  it("keeps the page number and the category together", () => {
    expect(
      publicPostListParamsSchema.parse({ page: "2", category: "react" }),
    ).toEqual({ page: 2, category: "react", tag: undefined, q: undefined });
  });

  it("reads a trimmed tag key and drops an empty one", () => {
    expect(publicPostListParamsSchema.parse({ tag: " c# " }).tag).toBe("c#");
    expect(publicPostListParamsSchema.parse({ tag: "" }).tag).toBeUndefined();
    expect(publicPostListParamsSchema.parse({}).tag).toBeUndefined();
  });

  it("accepts the first value of a repeated tag parameter", () => {
    expect(
      publicPostListParamsSchema.parse({ tag: ["c#", "css"] }).tag,
    ).toBe("c#");
  });
});

describe("search query", () => {
  it("trims the query", () => {
    expect(publicPostListParamsSchema.parse({ q: "  ری‌اکت  " }).q).toBe(
      "ری‌اکت",
    );
  });

  it("cuts the query to 60 characters", () => {
    const long = "a".repeat(80);

    expect(publicPostListParamsSchema.parse({ q: long }).q).toBe("a".repeat(60));
  });

  it("treats a query shorter than two letters as absent", () => {
    expect(publicPostListParamsSchema.parse({ q: "a" }).q).toBeUndefined();
    expect(publicPostListParamsSchema.parse({ q: "  a  " }).q).toBeUndefined();
    expect(publicPostListParamsSchema.parse({ q: "" }).q).toBeUndefined();
    expect(publicPostListParamsSchema.parse({}).q).toBeUndefined();
  });

  it("accepts the first value of a repeated query parameter", () => {
    expect(
      publicPostListParamsSchema.parse({ q: ["ری‌اکت", "css"] }).q,
    ).toBe("ری‌اکت");
  });

  it("keeps the tag and the category that the page will ignore", () => {
    expect(
      publicPostListParamsSchema.parse({ q: "react", tag: "c#", category: "css" }),
    ).toEqual({ page: 1, category: "css", tag: "c#", q: "react" });
  });
});

describe("publicTagKeySchema", () => {
  it("accepts keys that are not slugs", () => {
    expect(publicTagKeySchema.safeParse("c#").success).toBe(true);
    expect(publicTagKeySchema.safeParse("c++").success).toBe(true);
    expect(publicTagKeySchema.safeParse("ری-اکت").success).toBe(true);
  });

  it("rejects an empty or too long key", () => {
    expect(publicTagKeySchema.safeParse("").success).toBe(false);
    expect(publicTagKeySchema.safeParse("a".repeat(41)).success).toBe(false);
    expect(publicTagKeySchema.safeParse(undefined).success).toBe(false);
  });
});
