import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  approvePostInputSchema,
  reviewPostInputSchema,
} from "@/src/lib/validations/post-review.schema";

const MIN_MESSAGE = "دلیل باید دست‌کم ۵ نویسه باشد.";
const MAX_MESSAGE = "دلیل نباید بیشتر از ۵۰۰ نویسه باشد.";
const CONTROL_MESSAGE = "دلیل شامل نویسه‌های نامعتبر است.";

function parseReason(reason: unknown) {
  return reviewPostInputSchema.safeParse({ id: "5", reason });
}

function reasonErrors(reason: unknown): string[] | undefined {
  const result = parseReason(reason);
  if (result.success) return undefined;

  const { fieldErrors } = z.flattenError(result.error);
  return fieldErrors.reason;
}

describe("reviewReasonSchema", () => {
  it("accepts exactly five characters", () => {
    const result = parseReason("بررسی");

    expect(result.success).toBe(true);
    expect(result.data?.reason).toBe("بررسی");
  });

  it("accepts exactly five hundred characters", () => {
    const reason = "ا".repeat(500);
    const result = parseReason(reason);

    expect(result.success).toBe(true);
    expect(result.data?.reason).toBe(reason);
  });

  it("rejects four characters with the minimum message", () => {
    expect(reasonErrors("بررس")).toContain(MIN_MESSAGE);
  });

  it("rejects five hundred and one characters with the maximum message", () => {
    expect(reasonErrors("ا".repeat(501))).toContain(MAX_MESSAGE);
  });

  it("rejects an empty value with the minimum message", () => {
    expect(reasonErrors("")).toContain(MIN_MESSAGE);
  });

  it("rejects a missing value with the minimum message", () => {
    expect(reasonErrors(null)).toContain(MIN_MESSAGE);
    expect(reasonErrors(undefined)).toContain(MIN_MESSAGE);
  });

  it("rejects a whitespace-only value with the minimum message", () => {
    expect(reasonErrors("        ")).toContain(MIN_MESSAGE);
  });

  it("rejects control characters", () => {
    expect(reasonErrors("دلیل\u0000رد")).toContain(CONTROL_MESSAGE);
    expect(reasonErrors("\u0001\u0002\u0003\u0004\u0005")).toContain(
      CONTROL_MESSAGE,
    );
  });

  it("trims the surrounding spaces and collapses the inner ones", () => {
    const result = parseReason("  دلیل   رد  ");

    expect(result.data?.reason).toBe("دلیل رد");
  });
});

describe("post review id", () => {
  it("accepts a valid post id", () => {
    expect(approvePostInputSchema.safeParse({ id: "12" }).data).toEqual({
      id: 12,
    });
  });

  it("rejects an empty, zero, negative, non-numeric or missing id", () => {
    for (const id of ["", "0", "-1", "abc"]) {
      expect(approvePostInputSchema.safeParse({ id }).success).toBe(false);
      expect(
        reviewPostInputSchema.safeParse({ id, reason: "دلیل رد" }).success,
      ).toBe(false);
    }

    expect(approvePostInputSchema.safeParse({}).success).toBe(false);
  });
});

describe("approvePostInputSchema", () => {
  it("does not ask for a reason", () => {
    expect(approvePostInputSchema.safeParse({ id: "7" }).success).toBe(true);
  });
});
