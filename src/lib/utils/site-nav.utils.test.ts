import { describe, expect, it } from "vitest";

import { getNavActiveState } from "@/src/lib/utils/site-nav.utils";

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
