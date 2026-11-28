import { describe, expect, it } from "vitest";

import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";

describe("POST_STATUS_LABELS", () => {
  it("has a non-empty label for every status", () => {
    for (const status of Object.values(PostStatus)) {
      expect(POST_STATUS_LABELS[status], status).toBeTruthy();
    }
  });

  it("uses the expected Persian texts", () => {
    expect(POST_STATUS_LABELS).toEqual({
      DRAFT: "پیش‌نویس",
      PENDING: "در انتظار بررسی",
      PUBLISHED: "منتشرشده",
      REJECTED: "ردشده",
      ARCHIVED: "بایگانی‌شده",
    });
  });
});
