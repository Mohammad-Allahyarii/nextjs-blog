import { describe, expect, it } from "vitest";

import {
  BLOG_PATH,
  CATEGORIES_PATH,
} from "@/src/lib/constants/blog-routes.constants";
import { SITE_NAV_ITEMS } from "@/src/lib/constants/site-nav.constants";

describe("SITE_NAV_ITEMS", () => {
  it("includes a link to the blog page", () => {
    const blog = SITE_NAV_ITEMS.find((item) => item.href === BLOG_PATH);

    expect(blog?.label).toBe("مقالات");
  });

  it("keeps one entry per destination", () => {
    const hrefs = SITE_NAV_ITEMS.map((item) => item.href);

    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("opens the categories menu on the categories page", () => {
    const categories = SITE_NAV_ITEMS.find(
      (item) => item.href === CATEGORIES_PATH,
    );

    expect(categories?.menu).toBe("categories");
  });
});
