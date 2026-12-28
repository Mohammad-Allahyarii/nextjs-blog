import {
  BLOG_PATH,
  CATEGORIES_PATH,
} from "@/src/lib/constants/blog-routes.constants";

export type SiteNavItem = {
  readonly label: string;
  readonly href: string;
  /** The item opens a panel of categories instead of a plain link only. */
  readonly menu?: "categories";
};

/** The plain category data the header menus render in the browser. */
export type SiteNavCategory = {
  readonly name: string;
  readonly slug: string;
};

/**
 * One list for the public header nav, so the links never drift. The order is
 * the order a reader sees on the page.
 */
export const SITE_NAV_ITEMS: readonly SiteNavItem[] = [
  { label: "خانه", href: "/" },
  { label: "مقالات", href: BLOG_PATH },
  { label: "دسته‌بندی‌ها", href: CATEGORIES_PATH, menu: "categories" },
];
