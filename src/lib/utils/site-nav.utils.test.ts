import { describe, expect, it } from "vitest";

import {
  getActiveCategorySlug,
  getNavActiveState,
} from "@/src/lib/utils/site-nav.utils";

describe("getNavActiveState", () => {
  it("marks the home link active on the home page only", () => {
    expect(getNavActiveState("/", "/")).toBe("exact");
    expect(getNavActiveState("/blog", "/")).toBeNull();
    expect(getNavActiveState("/blog/my-post", "/")).toBeNull();
  });

  it("marks a section link active on its own page", () => {
    expect(getNavActiveState("/blog", "/blog")).toBe("exact");
    expect(getNavActiveState("/categories", "/categories")).toBe("exact");
  });

  it("keeps a section link active on the pages under it", () => {
    expect(getNavActiveState("/blog/my-post", "/blog")).toBe("parent");
    expect(getNavActiveState("/blog/my-post/edit", "/blog")).toBe("parent");
  });

  it("does not match a path that only starts with the same letters", () => {
    expect(getNavActiveState("/blogroll", "/blog")).toBeNull();
    expect(getNavActiveState("/categories-old", "/categories")).toBeNull();
  });

  it("marks no link active on an unrelated page", () => {
    expect(getNavActiveState("/auth", "/blog")).toBeNull();
    expect(getNavActiveState("/auth", "/")).toBeNull();
  });
});

describe("getActiveCategorySlug", () => {
  it("reads the filter of the blog list", () => {
    expect(getActiveCategorySlug("/blog", "category=react")).toBe("react");
  });

  it("decodes a slug with reserved characters", () => {
    expect(getActiveCategorySlug("/blog", "category=a%26b")).toBe("a&b");
  });

  it("ignores a missing, empty or unrelated query", () => {
    expect(getActiveCategorySlug("/blog", "")).toBeNull();
    expect(getActiveCategorySlug("/blog", "category=")).toBeNull();
    expect(getActiveCategorySlug("/blog", "page=2")).toBeNull();
  });

  it("reads the category of a category page", () => {
    expect(getActiveCategorySlug("/categories/react", "")).toBe("react");
    expect(getActiveCategorySlug("/categories/a%26b", "")).toBe("a&b");
  });

  it("ignores the filter outside the blog list and category pages", () => {
    expect(getActiveCategorySlug("/blog/my-post", "category=react")).toBeNull();
    expect(getActiveCategorySlug("/categories", "category=react")).toBeNull();
    expect(getActiveCategorySlug("/categories/react/extra", "")).toBeNull();
    expect(getActiveCategorySlug("/", "category=react")).toBeNull();
  });
});
