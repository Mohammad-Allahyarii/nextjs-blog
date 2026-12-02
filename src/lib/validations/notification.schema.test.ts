import { describe, expect, it } from "vitest";

import { notificationIdSchema } from "@/src/lib/validations/notification.schema";

describe("notificationIdSchema", () => {
  it("accepts the smallest and the largest Prisma Int", () => {
    expect(notificationIdSchema.safeParse(1).data).toBe(1);
    expect(notificationIdSchema.safeParse(2147483647).data).toBe(2147483647);
  });

  it("rejects zero, negative and fractional values", () => {
    for (const id of [0, -1, 1.5]) {
      expect(notificationIdSchema.safeParse(id).success).toBe(false);
    }
  });

  it("rejects non-numbers and non-finite numbers", () => {
    for (const id of [NaN, Infinity, -Infinity]) {
      expect(notificationIdSchema.safeParse(id).success).toBe(false);
    }
  });

  it("rejects a numeric string instead of coercing it", () => {
    expect(notificationIdSchema.safeParse("1").success).toBe(false);
  });

  it("rejects null and undefined", () => {
    expect(notificationIdSchema.safeParse(null).success).toBe(false);
    expect(notificationIdSchema.safeParse(undefined).success).toBe(false);
  });

  it("rejects a value above the Prisma Int range", () => {
    expect(notificationIdSchema.safeParse(2147483648).success).toBe(false);
  });
});
