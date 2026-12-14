import { z } from "zod";

import { POST_SLUG_MAX_LENGTH } from "@/src/lib/constants/post.constants";
import {
  SEARCH_QUERY_MAX_LENGTH,
  SEARCH_QUERY_MIN_LENGTH,
} from "@/src/lib/constants/public-post.constants";
import { SLUG_PATTERN } from "@/src/lib/utils/slug";
import { TAG_KEY_MAX_LENGTH } from "@/src/lib/utils/tag-key";

const TAG_KEY_INVALID = "برچسب انتخاب‌شده معتبر نیست.";

// A repeated query parameter (?page=1&page=2) resolves to its first value.
const firstValue = (value: unknown): string | undefined => {
  if (Array.isArray(value)) {
    const [first] = value;
    return typeof first === "string" ? first : undefined;
  }

  return typeof value === "string" ? value : undefined;
};

/**
 * The search text of one address. The address may hold anything, so the value
 * is trimmed and cut instead of rejected, and a query shorter than two letters
 * is treated as no search at all.
 */
const toSearchQuery = (value: unknown): string | undefined => {
  const raw = firstValue(value);
  if (raw === undefined) return undefined;

  const query = raw.trim().slice(0, SEARCH_QUERY_MAX_LENGTH).trim();

  return query.length < SEARCH_QUERY_MIN_LENGTH ? undefined : query;
};

// A hand-written query string must never throw: an invalid page falls back to 1
// and a value the route cannot use falls back to "no category". A category is
// kept as written, because the page answers an unknown slug with not-found.
export const publicPostListParamsSchema = z.object({
  page: z.preprocess(
    firstValue,
    z.coerce.number().int().min(1).max(10000).catch(1),
  ),
  category: z
    .preprocess(
      firstValue,
      z
        .string()
        .trim()
        .optional()
        .catch(() => undefined),
    )
    .transform((value) => (value === undefined || value === "" ? undefined : value)),
  tag: z
    .preprocess(
      firstValue,
      z
        .string()
        .trim()
        .optional()
        .catch(() => undefined),
    )
    .transform((value) => (value === undefined || value === "" ? undefined : value)),
  q: z.preprocess(toSearchQuery, z.string().optional()),
});

// A tag key is not a slug: "c#" and ".net" are keys too. Only its length is
// limited here, so a hand-written key never reaches the tag list.
export const publicTagKeySchema = z
  .string({ error: TAG_KEY_INVALID })
  .min(1, TAG_KEY_INVALID)
  .max(TAG_KEY_MAX_LENGTH, TAG_KEY_INVALID);

// Route slugs are parsed exactly as they arrive, never normalized: an uppercase
// or non-Latin address must not resolve to an existing article.
export const publicPostSlugSchema = z
  .string({ error: "آدرس مقاله معتبر نیست." })
  .min(1, "آدرس مقاله معتبر نیست.")
  .max(POST_SLUG_MAX_LENGTH, "آدرس مقاله معتبر نیست.")
  .regex(SLUG_PATTERN, "آدرس مقاله معتبر نیست.");
