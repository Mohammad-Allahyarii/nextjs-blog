import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { getCachedPublishedPostSlugs } from "@/src/lib/cache/public-posts.cache";
import { BLOG_PATH, getBlogPostPath } from "@/src/lib/constants/blog-routes.constants";
import { getSiteUrl } from "@/src/lib/constants/site.constants";

// Only pages a visitor can reach without signing in belong here.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Opts this route out of build-time prerendering so the build does not
  // need a reachable database.
  await connection();

  const posts = await getCachedPublishedPostSlugs();

  return [
    { url: getSiteUrl("/"), changeFrequency: "daily", priority: 1 },
    {
      url: getSiteUrl(BLOG_PATH),
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: getSiteUrl("/categories"),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...posts.map((post) => ({
      url: getSiteUrl(getBlogPostPath(post.slug)),
      lastModified: post.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
