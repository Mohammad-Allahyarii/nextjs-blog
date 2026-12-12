import { describe, expect, it } from "vitest";

import { categoryInputSchema } from "@/src/lib/validations/taxonomy.schema";

const CATEGORY_COVER =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/categories/cover.jpg";
const POST_COVER =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/cover.jpg";

function input(overrides: Record<string, unknown> = {}) {
  return {
    name: "فناوری",
    slug: "tech",
    description: "",
    coverImage: "",
    showInFilter: undefined,
    ...overrides,
  };
}

describe("categoryInputSchema", () => {
  it("trims the description", () => {
    const parsed = categoryInputSchema.parse(
      input({ description: "  متن توضیحات  " }),
    );

    expect(parsed.description).toBe("متن توضیحات");
  });

  it("turns an empty description into null", () => {
    expect(categoryInputSchema.parse(input()).description).toBeNull();
    expect(
      categoryInputSchema.parse(input({ description: "   " })).description,
    ).toBeNull();
  });

  it("accepts a description of exactly 200 characters", () => {
    const parsed = categoryInputSchema.safeParse(
      input({ description: "ا".repeat(200) }),
    );

    expect(parsed.success).toBe(true);
  });

  it("rejects a description longer than 200 characters", () => {
    const parsed = categoryInputSchema.safeParse(
      input({ description: "ا".repeat(201) }),
    );

    expect(parsed.success).toBe(false);
    if (parsed.success) throw new Error("expected a failure");
    expect(parsed.error.issues[0]?.path).toEqual(["description"]);
  });

  it("turns an empty cover image into null", () => {
    expect(categoryInputSchema.parse(input()).coverImage).toBeNull();
  });

  it("accepts a cover image in the category folder", () => {
    const parsed = categoryInputSchema.parse(
      input({ coverImage: CATEGORY_COVER }),
    );

    expect(parsed.coverImage).toBe(CATEGORY_COVER);
  });

  it("rejects a cover image from another folder", () => {
    const parsed = categoryInputSchema.safeParse(
      input({ coverImage: POST_COVER }),
    );

    expect(parsed.success).toBe(false);
  });

  it("rejects a cover image that is not our own delivery URL", () => {
    const parsed = categoryInputSchema.safeParse(
      input({
        coverImage:
          "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/categories/cover.exe",
      }),
    );

    expect(parsed.success).toBe(false);
  });

  it("reads the switch value as a boolean", () => {
    expect(categoryInputSchema.parse(input()).showInFilter).toBe(false);
    expect(
      categoryInputSchema.parse(input({ showInFilter: "on" })).showInFilter,
    ).toBe(true);
  });
});
