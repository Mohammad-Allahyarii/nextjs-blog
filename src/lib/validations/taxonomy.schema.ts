import { z } from "zod";
import {
  TAXONOMY_NAME_MAX_LENGTH,
  TAXONOMY_NAME_MIN_LENGTH,
  TAXONOMY_SLUG_MAX_LENGTH,
} from "@/src/lib/constants/taxonomy.constants";
import { normalizeSlug, SLUG_PATTERN } from "@/src/lib/utils/slug";
import { normalizeName } from "@/src/lib/validations/profile.schema";

// Everything below comes from the browser (FormData or searchParams) and is
// treated as untrusted. Invalid list filters fall back to a safe default
// instead of throwing, so a hand-written URL can never break the page.

export const taxonomyInputSchema = z.object({
  name: z
    .string({ error: "نام را وارد کنید." })
    .transform(normalizeName)
    .pipe(
      z
        .string()
        .min(1, { error: "نام را وارد کنید." })
        .min(TAXONOMY_NAME_MIN_LENGTH, { error: "نام باید حداقل ۲ حرف باشد." })
        .max(TAXONOMY_NAME_MAX_LENGTH, {
          error: "نام نمی‌تواند بیشتر از ۴۰ حرف باشد.",
        })
        .regex(/^[^\p{Cc}]+$/u, { error: "نام شامل نویسه‌ی نامعتبر است." }),
    ),
  slug: z
    .string({ error: "نشانه‌ی آدرس را وارد کنید." })
    .transform(normalizeSlug)
    .pipe(
      z
        .string()
        .min(1, { error: "نشانه‌ی آدرس را وارد کنید." })
        .max(TAXONOMY_SLUG_MAX_LENGTH, {
          error: "نشانه‌ی آدرس نمی‌تواند بیشتر از ۶۰ حرف باشد.",
        })
        .regex(SLUG_PATTERN, {
          error:
            "نشانه‌ی آدرس فقط می‌تواند شامل حروف لاتین کوچک، عدد و خط تیره باشد.",
        }),
    ),
});

export const taxonomyIdSchema = z.coerce
  .number({ error: "شناسه نامعتبر است." })
  .int({ error: "شناسه نامعتبر است." })
  .positive({ error: "شناسه نامعتبر است." })
  .max(2147483647, { error: "شناسه نامعتبر است." });

export const updateTaxonomySchema = taxonomyInputSchema.extend({
  id: taxonomyIdSchema,
});

export const deleteTaxonomySchema = z.object({
  id: taxonomyIdSchema,
});

export const mergeTagsSchema = z.object({
  sourceId: taxonomyIdSchema,
  targetId: taxonomyIdSchema,
});

// A repeated query parameter (?q=a&q=b) resolves to its first value.
const firstValue = (value: unknown): string | undefined => {
  if (Array.isArray(value)) {
    const [first] = value;
    return typeof first === "string" ? first : undefined;
  }

  return typeof value === "string" ? value : undefined;
};

const emptyToUndefined = (value: string | undefined): string | undefined =>
  value ? value : undefined;

export const taxonomyListParamsSchema = z.object({
  q: z
    .preprocess(
      firstValue,
      z.string().trim().max(100).optional().catch(undefined),
    )
    .transform(emptyToUndefined),
  page: z.preprocess(
    firstValue,
    z.coerce.number().int().min(1).max(10000).catch(1),
  ),
});

export type TaxonomyListParams = z.infer<typeof taxonomyListParamsSchema>;
