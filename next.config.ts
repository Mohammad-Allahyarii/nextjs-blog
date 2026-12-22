import type { NextConfig } from "next";

import { SECURITY_HEADERS } from "./src/lib/constants/security-headers.constants";

const nextConfig: NextConfig = {
  /* config options here */
  // The stack is already public; the header only helps an attacker choose.
  poweredByHeader: false,
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
    // The default Server Action limit is 1 MB. Avatar uploads allow 2 MB, plus
    // the multipart overhead (10-20 KB), so 3 MB leaves room without inviting
    // large bodies.
    serverActions: {
      bodySizeLimit: "3mb",
    },
    // Only add this if the first line alone does not fix the upload
    proxyClientMaxBodySize: "3mb",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      {
        // Old search addresses keep working; a page number in the address is
        // passed through to the new search page automatically.
        source: "/blog",
        has: [
          {
            type: "query",
            key: "q",
            value: "(?<q>.*)",
          },
        ],
        destination: "/search?q=:q",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        // Every route: pages, the auth endpoints and the static files.
        source: "/(.*)",
        headers: [...SECURITY_HEADERS],
      },
    ];
  },
};

export default nextConfig;
