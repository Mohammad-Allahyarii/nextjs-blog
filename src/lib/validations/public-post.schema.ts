import { z } from "zod";

import { POST_SLUG_MAX_LENGTH } from "@/src/lib/constants/post.constants";
import { TAXONOMY_SLUG_MAX_LENGTH } from "@/src/lib/constants/taxonomy.constants";
import { SLUG_PATTERN } from "@/src/lib/utils/slug";

// A repeated query parameter (?page=1&page=2) resolves to its first value.
const firstValue = (value: unknown): string | undefined => {
  if (Array.isArray(value)) {
    const [first] = value;
    return typeof first === "string" ? first : undefined;
  }

  return typeof value === "string" ? value : undefined;
};

// A hand-written query string must never throw: an invalid page falls back to 1
// and a value the route cannot use falls back to "no category".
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
        .max(TAXONOMY_SLUG_MAX_LENGTH)
        .optional()
        .catch(() => undefined),
    )
    .transform((value) => (value === undefined || value === "" ? undefined : value)),
});

// Route slugs are parsed exactly as they arrive, never normalized: an uppercase
// or non-Latin address must not resolve to an existing article.
export const publicPostSlugSchema = z
  .string({ error: "آدرس مقاله معتبر نیست." })
  .min(1, "آدرس مقاله معتبر نیست.")
  .max(POST_SLUG_MAX_LENGTH, "آدرس مقاله معتبر نیست.")
  .regex(SLUG_PATTERN, "آدرس مقاله معتبر نیست.");
