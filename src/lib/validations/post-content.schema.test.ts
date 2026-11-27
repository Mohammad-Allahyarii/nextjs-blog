import { describe, expect, it } from "vitest";

import { POST_CONTENT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import { postContentSchema } from "@/src/lib/validations/post-content.schema";

const EMPTY_MESSAGE = "متن مقاله نباید خالی باشد.";
const TOO_LONG_MESSAGE = "متن مقاله بیش از حد طولانی است.";
const INVALID_CHARS_MESSAGE = "متن مقاله شامل نویسه‌های نامعتبر است.";

function firstMessage(input: string): string | undefined {
  const result = postContentSchema.safeParse(input);

  return result.success ? undefined : result.error.issues[0]?.message;
}

describe("postContentSchema", () => {
  it("accepts normal text with tabs and newlines", () => {
    const result = postContentSchema.safeParse("خط اول\nخط دوم\tپایان");

    expect(result.success).toBe(true);
  });

  it("trims surrounding spaces", () => {
    const result = postContentSchema.safeParse("  متن مقاله  ");

    expect(result.success).toBe(true);
    expect(result.success ? result.data : null).toBe("متن مقاله");
  });

  it("rejects an empty string", () => {
    expect(firstMessage("")).toBe(EMPTY_MESSAGE);
  });

  it("rejects a spaces-only string", () => {
    expect(firstMessage("   ")).toBe(EMPTY_MESSAGE);
  });

  it("accepts content of exactly the maximum length", () => {
    const result = postContentSchema.safeParse("a".repeat(POST_CONTENT_MAX_LENGTH));

    expect(result.success).toBe(true);
  });

  it("rejects content longer than the maximum length", () => {
    expect(firstMessage("a".repeat(POST_CONTENT_MAX_LENGTH + 1))).toBe(
      TOO_LONG_MESSAGE,
    );
  });

  it("rejects a NUL character", () => {
    expect(firstMessage("متن\u0000")).toBe(INVALID_CHARS_MESSAGE);
  });

  it("rejects a BEL character", () => {
    expect(firstMessage("متن\u0007")).toBe(INVALID_CHARS_MESSAGE);
  });
});
