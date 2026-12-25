import { z } from "zod";

import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_MESSAGES } from "@/src/lib/constants/post-messages.constants";
import { POST_EXCERPT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import {
  POST_COVER_URL_MAX_LENGTH,
  POST_MAX_TAGS,
  POST_SLUG_MAX_LENGTH,
  POST_TITLE_MAX_LENGTH,
  POST_TITLE_MIN_LENGTH,
} from "@/src/lib/constants/post.constants";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { normalizeSlug, SLUG_PATTERN } from "@/src/lib/utils/slug";
import {
  dedupeTagNames,
  isValidTagName,
  normalizeTagName,
} from "@/src/lib/utils/tag-key";
import { postContentSchema } from "@/src/lib/validations/post-content.schema";

const CONTROL_CHARS = /\p{Cc}/u;
const NUMERIC_ID = /^\d{1,10}$/;
const MAX_INT32 = 2147483647;
const TAG_INVALID = "برچسب‌های انتخاب‌شده معتبر نیستند.";
const TAG_MAX = "حداکثر ۸ برچسب می‌توانید انتخاب کنید.";

// Missing form fields and empty strings both mean "not provided".
const emptyToUndefined = (value: unknown): unknown =>
  value === null || (typeof value === "string" && value.trim() === "") ? undefined : value;

// Tabs and line breaks become spaces, so a control character that is left is a real one.
const normalizeLine = (value: string): string =>
  value.normalize("NFKC").replace(/\s+/g, " ").trim();

const numericId = (message: string) =>
  z
    .string({ error: message })
    .regex(NUMERIC_ID, message)
    .transform(Number)
    .pipe(z.number().int(message).positive(message).max(MAX_INT32, message));

export const postTitleSchema = z
  .string({ error: "عنوان مقاله را وارد کنید." })
  .transform(normalizeLine)
  .pipe(
    z
      .string()
      .min(POST_TITLE_MIN_LENGTH, "عنوان مقاله باید دست‌کم ۳ نویسه باشد.")
      .max(POST_TITLE_MAX_LENGTH, "عنوان مقاله نباید بیشتر از ۱۲۰ نویسه باشد.")
      .refine((value) => !CONTROL_CHARS.test(value), "عنوان مقاله شامل نویسه‌های نامعتبر است."),
  );

export const postSlugSchema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .transform(normalizeSlug)
    .pipe(
      z
        .string()
        .max(POST_SLUG_MAX_LENGTH, "آدرس مقاله نباید بیشتر از ۸۰ نویسه باشد.")
        .regex(
          SLUG_PATTERN,
          "آدرس مقاله فقط می‌تواند شامل حروف لاتین کوچک، عدد و خط تیره باشد.",
        ),
    )
    .optional(),
);

export const postExcerptSchema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .transform(normalizeLine)
    .pipe(
      z
        .string()
        .max(
          POST_EXCERPT_MAX_LENGTH,
          `خلاصه‌ی مقاله نباید بیشتر از ${toPersianDigits(String(POST_EXCERPT_MAX_LENGTH))} نویسه باشد.`,
        )
        .refine((value) => !CONTROL_CHARS.test(value), "خلاصه‌ی مقاله شامل نویسه‌های نامعتبر است."),
    )
    .optional(),
);

export const postCoverImageSchema = z.preprocess(
  emptyToUndefined,
  z
    .string({ error: POST_MESSAGES.coverImageInvalid })
    .max(POST_COVER_URL_MAX_LENGTH, POST_MESSAGES.coverImageInvalid)
    .optional(),
);

export const postCategoryIdSchema = z
  .preprocess(emptyToUndefined, numericId("دسته‌بندی انتخاب‌شده معتبر نیست.").optional())
  .transform((value) => value ?? null);

// One typed tag. The display name is stored; the server resolves its key.
const postTagNameSchema = z
  .string({ error: TAG_INVALID })
  .transform(normalizeTagName)
  .refine(isValidTagName, { error: TAG_INVALID });

// Two spellings of one key are one tag, so the list is deduped before the cap.
export const postTagNamesSchema = z
  .array(postTagNameSchema, { error: TAG_INVALID })
  .transform(dedupeTagNames)
  .refine((tags) => tags.length <= POST_MAX_TAGS, TAG_MAX);

export const postIntentSchema = z.enum(["draft", "submit"], {
  error: "عملیات درخواستی معتبر نیست.",
});

export const postIdSchema = z.coerce.number().int().positive().max(2147483647);

export const postInputSchema = z.object({
  title: postTitleSchema,
  slug: postSlugSchema,
  excerpt: postExcerptSchema,
  content: postContentSchema,
  coverImage: postCoverImageSchema,
  categoryId: postCategoryIdSchema,
  tagNames: postTagNamesSchema,
  intent: postIntentSchema,
});

export const updatePostInputSchema = postInputSchema.extend({ id: postIdSchema });

// A missing id means "create a new draft". Slug is not part of autosave: it is
// never changed by autosave and always generated on create.
const optionalAutosaveIdSchema = z.preprocess(
  (value) => (value === null || value === "" ? undefined : value),
  postIdSchema.optional(),
);

const expectedUpdatedAtSchema = z.preprocess(
  emptyToUndefined,
  z.coerce.date().optional(),
);

export const autosavePostInputSchema = postInputSchema
  .omit({ intent: true, slug: true })
  .extend({
    id: optionalAutosaveIdSchema,
    expectedUpdatedAt: expectedUpdatedAtSchema,
  })
  .refine(
    (value) => value.id === undefined || value.expectedUpdatedAt instanceof Date,
    { path: ["expectedUpdatedAt"], message: "زمان آخرین تغییر مقاله معتبر نیست." },
  );

export const deletePostInputSchema = z.object({ id: postIdSchema });

export type PostId = z.infer<typeof postIdSchema>;
export type PostInput = z.infer<typeof postInputSchema>;
export type UpdatePostInput = z.infer<typeof updatePostInputSchema>;
export type AutosavePostInput = z.infer<typeof autosavePostInputSchema>;

// A repeated query parameter (?q=a&q=b) resolves to its first value.
const firstValue = (value: unknown): string | undefined => {
  if (Array.isArray(value)) {
    const [first] = value;
    return typeof first === "string" ? first : undefined;
  }

  return typeof value === "string" ? value : undefined;
};

// Hand-written list filters must never throw: an invalid value falls back to a
// safe default instead of breaking the page.
export const postListParamsSchema = z.object({
  q: z
    .preprocess(firstValue, z.string().trim().max(100).optional().catch(undefined))
    .transform((value) => (value === "" ? undefined : value)),
  page: z.preprocess(
    firstValue,
    z.coerce.number().int().min(1).max(10000).catch(1),
  ),
  status: z.preprocess(
    firstValue,
    z.enum(PostStatus).optional().catch(undefined),
  ),
});

export type PostListParams = z.infer<typeof postListParamsSchema>;
