import { BLOG_NAME } from "@/src/lib/constants/initial.constants";

// One origin for metadataBase, canonicals, the sitemap and the JSON-LD ids, so a
// new deployment only sets an env variable instead of editing several files.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const SITE_NAME = BLOG_NAME;

export const SITE_DESCRIPTION = "آخرین نوشته‌های منتشرشده.";

/** Absolute URL of a route, for the places a crawler needs no relative path. */
export function getSiteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}
