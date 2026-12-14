import { z } from "zod";
import {
  CATEGORY_COVER_URL_MAX_LENGTH,
  CATEGORY_IMAGE_UPLOAD_FOLDER,
} from "@/src/lib/constants/image-upload.constants";
import {
  TAXONOMY_DESCRIPTION_MAX_LENGTH,
  TAXONOMY_NAME_MAX_LENGTH,
  TAXONOMY_NAME_MIN_LENGTH,
  TAXONOMY_SLUG_MAX_LENGTH,
} from "@/src/lib/constants/taxonomy.constants";
import { isImageUrlInFolder } from "@/src/lib/utils/cloudinary.utils";
import { normalizeSlug, SLUG_PATTERN } from "@/src/lib/utils/slug";
import {
  isValidTagName,
  normalizeTagName,
  TAG_NAME_MAX_LENGTH,
} from "@/src/lib/utils/tag-key";
import type {
  TaxonomyFieldName,
} from "@/src/lib/types/taxonomy.types";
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

const DESCRIPTION_INVALID = "توضیحات معتبر نیست.";
const COVER_IMAGE_INVALID = "تصویر شاخص دسته‌بندی معتبر نیست.";

// Empty text means "no description"; the column is nullable, so it is stored as null.
const emptyToNull = (value: string): string | null =>
  value.length === 0 ? null : value;

// A checked switch submits "on"; an unchecked one submits nothing.
const checkboxToBoolean = (value: unknown): boolean =>
  value === "on" || value === "true";

export const taxonomyDescriptionSchema = z
  .string({ error: DESCRIPTION_INVALID })
  .trim()
  .max(TAXONOMY_DESCRIPTION_MAX_LENGTH, {
    error: "توضیحات نمی‌تواند بیشتر از ۲۰۰ کاراکتر باشد.",
  })
  .transform(emptyToNull);

export const categoryCoverImageSchema = z
  .string({ error: COVER_IMAGE_INVALID })
  .trim()
  .max(CATEGORY_COVER_URL_MAX_LENGTH, { error: COVER_IMAGE_INVALID })
  .transform(emptyToNull)
  .refine(
    (value) =>
      value === null || isImageUrlInFolder(value, CATEGORY_IMAGE_UPLOAD_FOLDER),
    { error: COVER_IMAGE_INVALID },
  );

export const categoryShowInFilterSchema = z
  .unknown()
  .transform(checkboxToBoolean)
  .pipe(z.boolean());

// Only categories carry the display fields; the tag forms keep using the base schema.
export const categoryInputSchema = taxonomyInputSchema.extend({
  description: taxonomyDescriptionSchema,
  coverImage: categoryCoverImageSchema,
  showInFilter: categoryShowInFilterSchema,
});

export const updateCategorySchema = categoryInputSchema.extend({
  id: taxonomyIdSchema,
});

export const deleteTaxonomySchema = z.object({
  id: taxonomyIdSchema,
});

// A tag form has only a name: its key and its slug come from that name.
const TAG_NAME_INVALID = "نام برچسب باید دست‌کم یک حرف یا عدد داشته باشد.";

export const tagNameSchema = z
  .string({ error: "نام را وارد کنید." })
  .transform(normalizeTagName)
  .pipe(
    z
      .string()
      .min(1, { error: "نام را وارد کنید." })
      .max(TAG_NAME_MAX_LENGTH, {
        error: "نام نمی‌تواند بیشتر از ۴۰ حرف باشد.",
      })
      .refine(isValidTagName, { error: TAG_NAME_INVALID }),
  );

export const tagInputSchema = z.object({
  name: tagNameSchema,
});

export const updateTagSchema = tagInputSchema.extend({
  id: taxonomyIdSchema,
});

// A switch submits "true" or "false" from a hidden field.
export const tagSuggestedSchema = z.object({
  id: taxonomyIdSchema,
  isSuggested: z
    .enum(["true", "false"], { error: "وضعیت پیشنهاد معتبر نیست." })
    .transform((value) => value === "true"),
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

// The tag list filters by the suggested flag; an unknown value shows every tag.
const SUGGESTED_FILTERS = ["all", "yes", "no"] as const;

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
  suggested: z.preprocess(
    firstValue,
    z.enum(SUGGESTED_FILTERS).catch("all"),
  ),
});

export type TaxonomyListParams = z.infer<typeof taxonomyListParamsSchema>;

const TAXONOMY_FIELD_NAMES: readonly TaxonomyFieldName[] = [
  "name",
  "slug",
  "description",
  "coverImage",
];

const isTaxonomyFieldName = (value: unknown): value is TaxonomyFieldName =>
  TAXONOMY_FIELD_NAMES.some((name) => name === value);

/** Keeps the first message of each known field; issues of other fields (for example id) are ignored. */
export function mapTaxonomyFieldErrors(
  error: z.ZodError,
): Partial<Record<TaxonomyFieldName, string[]>> {
  const fieldErrors: Partial<Record<TaxonomyFieldName, string[]>> = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (!isTaxonomyFieldName(field)) continue;

    fieldErrors[field] = [issue.message];
  }

  return fieldErrors;
}
