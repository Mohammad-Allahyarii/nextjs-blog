import { describe, expect, it } from "vitest";

import {
  BLOG_PATH,
  CATEGORIES_PATH,
  SEARCH_PATH,
  getBlogPostPath,
  getBlogTagPath,
  getCategoryPath,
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

  it("builds a category page path from a slug", () => {
    expect(CATEGORIES_PATH).toBe("/categories");
    expect(getCategoryPath("react")).toBe("/categories/react");
    expect(getCategoryPath("a&b")).toBe("/categories/a%26b");
  });

  it("points the search page at /search", () => {
    expect(SEARCH_PATH).toBe("/search");
  });
});
