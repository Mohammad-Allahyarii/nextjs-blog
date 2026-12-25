import type { RateLimitPolicy } from "@/src/lib/rate-limit";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

/** One Persian message for every rejected request, whatever the action. */
export const RATE_LIMITED_MESSAGE =
  "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.";

/** Keys are action names; the limiter adds the user id or the address. */
export const RATE_LIMIT_ACTIONS = {
  postCreate: "post:create",
  postUpdate: "post:update",
  postAutosave: "post:autosave",
  uploadSign: "upload:sign",
  commentCreate: "comment:create",
  privileged: "admin",
  commentsPage: "comments:page",
  postLike: "post:like",
  postSearch: "post:search",
  avatarUpdate: "avatar:update",
  avatarRemove: "avatar:remove",
} as const;

export const RATE_LIMITS = {
  postCreate: { limit: 10, windowMs: HOUR_MS },
  postUpdate: { limit: 60, windowMs: HOUR_MS },
  // Autosave is quiet and rapid: 4 requests a minute is already generous.
  postAutosave: { limit: 300, windowMs: HOUR_MS },
  uploadSign: { limit: 30, windowMs: HOUR_MS },
  // The comment limit that was already enforced: 5 comments per 10 minutes.
  commentCreate: { limit: 5, windowMs: 10 * MINUTE_MS },
  // Ban, role, session, review, comment moderation, taxonomy and settings.
  // One bulk call counts as one request.
  privileged: { limit: 60, windowMs: MINUTE_MS },
  commentsPage: { limit: 60, windowMs: MINUTE_MS },
  // A like or an unlike is one request; a real reader never clicks 30 times a minute.
  postLike: { limit: 30, windowMs: MINUTE_MS },
  // One search is one page load; a reader never loads 30 pages a minute.
  postSearch: { limit: 30, windowMs: MINUTE_MS },
  // One avatar change every 5 seconds: a real person never needs more.
  avatarUpdate: { limit: 1, windowMs: 5 * 1000 },
  avatarRemove: { limit: 1, windowMs: 5 * 1000 },
} as const satisfies Record<string, RateLimitPolicy>;
