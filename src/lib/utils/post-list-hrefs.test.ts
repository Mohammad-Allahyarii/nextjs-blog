import { describe, expect, it } from "vitest";

import { PostStatus } from "@/src/generated/prisma/enums";
import { POSTS_PATH } from "@/src/lib/constants/post-routes.constants";
import { STAFF_POSTS_PATH } from "@/src/lib/constants/staff-post-routes.constants";
import {
  getPostsHref,
  getStaffPostsHref,
} from "@/src/lib/utils/post-list-hrefs";

describe("getStaffPostsHref", () => {
  it("returns the bare path when nothing is set", () => {
    expect(getStaffPostsHref({})).toBe(STAFF_POSTS_PATH);
    expect(getStaffPostsHref({ q: "", status: undefined })).toBe(
      STAFF_POSTS_PATH,
    );
  });

  it("writes the query and the status", () => {
    expect(getStaffPostsHref({ status: PostStatus.PENDING, q: "react" })).toBe(
      `${STAFF_POSTS_PATH}?q=react&status=PENDING`,
    );
  });

  it("writes only the status when there is no query", () => {
    expect(getStaffPostsHref({ status: PostStatus.PUBLISHED })).toBe(
      `${STAFF_POSTS_PATH}?status=PUBLISHED`,
    );
  });

  it("never writes a page", () => {
    expect(
      getStaffPostsHref({ status: PostStatus.DRAFT, q: "x" }),
    ).not.toContain("page=");
  });
});

describe("getPostsHref", () => {
  it("uses the own posts path", () => {
    expect(getPostsHref({})).toBe(POSTS_PATH);
    expect(getPostsHref({ status: PostStatus.DRAFT, q: "a b" })).toBe(
      `${POSTS_PATH}?q=a+b&status=DRAFT`,
    );
  });
});
