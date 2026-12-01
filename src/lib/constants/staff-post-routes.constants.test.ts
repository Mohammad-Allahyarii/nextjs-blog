import { describe, expect, it } from "vitest";

import {
  STAFF_POSTS_PATH,
  getStaffPostPath,
} from "@/src/lib/constants/staff-post-routes.constants";

describe("staff post routes", () => {
  it("points at the staff posts list", () => {
    expect(STAFF_POSTS_PATH).toBe("/dashboard/admin/posts");
  });

  it("builds the review path from a number and from a string", () => {
    expect(getStaffPostPath(5)).toBe("/dashboard/admin/posts/5");
    expect(getStaffPostPath("5")).toBe("/dashboard/admin/posts/5");
  });
});
