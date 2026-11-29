import { describe, expect, it } from "vitest";

import {
  BLOG_PATH,
  getBlogPostPath,
} from "@/src/lib/constants/blog-routes.constants";

describe("blog routes", () => {
  it("points the public list at /blog", () => {
    expect(BLOG_PATH).toBe("/blog");
  });

  it("builds an article path from a slug", () => {
    expect(getBlogPostPath("my-post")).toBe("/blog/my-post");
  });
});
