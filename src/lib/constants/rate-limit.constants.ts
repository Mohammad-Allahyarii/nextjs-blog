import type { RateLimitPolicy } from "@/src/lib/rate-limit";

export const RATE_LIMITS = {
  imageUploadSignature: { limit: 20, windowSeconds: 600 },
  postWrite: { limit: 30, windowSeconds: 600 },
} as const satisfies Record<string, RateLimitPolicy>;
