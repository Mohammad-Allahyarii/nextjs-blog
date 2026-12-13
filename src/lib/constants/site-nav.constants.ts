import { BLOG_PATH } from "@/src/lib/constants/blog-routes.constants";

export type SiteNavItem = {
  readonly label: string;
  readonly href: string;
};

/**
 * One list for the desktop nav and the mobile menu, so the two never drift.
 * The order is the order a reader sees on the page.
 */
export const SITE_NAV_ITEMS: readonly SiteNavItem[] = [
  { label: "خانه", href: "/" },
  { label: "مقالات", href: BLOG_PATH },
  { label: "دسته‌بندی‌ها", href: "/categories" },
];
