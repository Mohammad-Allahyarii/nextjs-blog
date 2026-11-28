import { describe, expect, it } from "vitest";

import {
  getEditPostPath,
  NEW_POST_PATH,
  POSTS_PATH,
} from "@/src/lib/constants/post-routes.constants";

describe("post route constants", () => {
  it("points at the posts list and the new post page", () => {
    expect(POSTS_PATH).toBe("/dashboard/posts");
    expect(NEW_POST_PATH).toBe("/dashboard/posts/new");
  });

  it("builds the edit path from a numeric or a string id", () => {
    expect(getEditPostPath(5)).toBe("/dashboard/posts/5/edit");
    expect(getEditPostPath("5")).toBe("/dashboard/posts/5/edit");
  });
});
