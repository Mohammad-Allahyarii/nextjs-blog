import type { NextConfig } from "next";

import { SECURITY_HEADERS } from "./src/lib/constants/security-headers.constants";

const nextConfig: NextConfig = {
  /* config options here */
  // The stack is already public; the header only helps an attacker choose.
  poweredByHeader: false,
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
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
