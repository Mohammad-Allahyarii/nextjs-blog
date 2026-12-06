import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/src/lib/constants/site.constants";

// /auth and /403 stay crawlable: a disallowed URL cannot report its noindex.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard", "/api", "/onboarding"],
    },
    sitemap: getSiteUrl("/sitemap.xml"),
  };
}
