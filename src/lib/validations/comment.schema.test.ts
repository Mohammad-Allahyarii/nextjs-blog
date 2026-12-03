import { describe, expect, it } from "vitest";

import {
  commentBodySchema,
  createCommentInputSchema,
  loadCommentsInputSchema,
} from "@/src/lib/validations/comment.schema";

describe("commentBodySchema", () => {
  it("trims the body and keeps the inner line breaks", () => {
    expect(commentBodySchema.parse("  سلام\nدنیا  ")).toBe("سلام\nدنیا");
  });

  it("normalizes Windows line breaks", () => {
    expect(commentBodySchema.parse("a\r\nb")).toBe("a\nb");
  });

  it("rejects a body below the minimum after trimming", () => {
    expect(commentBodySchema.safeParse("  a  ").success).toBe(false);
  });

  it("rejects a body above the maximum instead of cutting it", () => {
    expect(commentBodySchema.safeParse("x".repeat(2001)).success).toBe(false);
  });

  it("rejects a control character but allows a tab", () => {
    expect(commentBodySchema.safeParse("سلام\u0007").success).toBe(false);
    expect(commentBodySchema.safeParse("سلام\tدنیا").success).toBe(true);
  });

  it("rejects a non-string body", () => {
    expect(commentBodySchema.safeParse(undefined).success).toBe(false);
    expect(commentBodySchema.safeParse(12).success).toBe(false);
  });
});

describe("createCommentInputSchema", () => {
  it("accepts a top-level comment", () => {
    const result = createCommentInputSchema.safeParse({
      postId: 1,
      body: "سلام",
    });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ postId: 1, body: "سلام" });
  });

  it("accepts a reply", () => {
    expect(
      createCommentInputSchema.safeParse({
        postId: 1,
        parentId: 2,
        body: "سلام",
      }).success,
    ).toBe(true);
  });

  it("rejects ids sent as strings and ids above the Prisma Int range", () => {
    expect(
      createCommentInputSchema.safeParse({ postId: "1", body: "سلام" }).success,
    ).toBe(false);
    expect(
      createCommentInputSchema.safeParse({
        postId: 2147483648,
        body: "سلام",
      }).success,
    ).toBe(false);
  });
});

describe("loadCommentsInputSchema", () => {
  it("accepts a missing or null cursor", () => {
    expect(loadCommentsInputSchema.safeParse({ postId: 1 }).success).toBe(true);
    expect(
      loadCommentsInputSchema.safeParse({ postId: 1, cursor: null }).success,
    ).toBe(true);
  });

  it("rejects a zero or negative cursor", () => {
    expect(
      loadCommentsInputSchema.safeParse({ postId: 1, cursor: 0 }).success,
    ).toBe(false);
    expect(
      loadCommentsInputSchema.safeParse({ postId: 1, cursor: -5 }).success,
    ).toBe(false);
  });
});
