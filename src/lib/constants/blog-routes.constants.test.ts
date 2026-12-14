import { describe, expect, it } from "vitest";

import {
  BLOG_PATH,
  getBlogPostPath,
  getBlogTagPath,
} from "@/src/lib/constants/blog-routes.constants";

describe("blog routes", () => {
  it("points the public list at /blog", () => {
    expect(BLOG_PATH).toBe("/blog");
  });

  it("builds an article path from a slug", () => {
    expect(getBlogPostPath("my-post")).toBe("/blog/my-post");
  });

  it("builds a tag filter path from a key", () => {
    expect(getBlogTagPath("ری-اکت")).toBe("/blog?tag=%D8%B1%DB%8C-%D8%A7%DA%A9%D8%AA");
  });

  it("encodes the symbols of a key", () => {
    expect(getBlogTagPath("c#")).toBe("/blog?tag=c%23");
    expect(getBlogTagPath("a&b")).toBe("/blog?tag=a%26b");
  });
});
