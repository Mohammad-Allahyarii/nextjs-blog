import "server-only";

import { connection } from "next/server";

import {
  RATE_LIMIT_ACTIONS,
  RATE_LIMITS,
} from "@/src/lib/constants/rate-limit.constants";
import { searchPublishedPosts } from "@/src/lib/db/public-posts";
import { checkRateLimit, ipRateLimitKey } from "@/src/lib/rate-limit";
import type { PublicPostListResult } from "@/src/lib/types/public-post.types";

export type BlogSearchPage =
  | { status: "rate_limited" }
  | { status: "ok"; result: PublicPostListResult };

/**
 * One page of public search results.
 *
 * The limiter runs before the query, so a blocked address costs no read. The
 * result is never cached: it depends on the words of this request.
 */
export async function loadBlogSearchPage(input: {
  page: number;
  words: readonly string[];
  ip: string | null;
}): Promise<BlogSearchPage> {
  // Search is request-time only: the rate limiter reads the current time.
  await connection();

  // A request without a forwarded address cannot be counted, so it is not
  // limited; the same rule as the other public read.
  if (input.ip !== null) {
    const rateLimit = await checkRateLimit(
      ipRateLimitKey(RATE_LIMIT_ACTIONS.postSearch, input.ip),
      RATE_LIMITS.postSearch,
    );

    if (!rateLimit.ok) {
      return { status: "rate_limited" };
    }
  }

  return {
    status: "ok",
    result: await searchPublishedPosts({
      page: input.page,
      words: input.words,
    }),
  };
}