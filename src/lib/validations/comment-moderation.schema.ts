import { z } from "zod";

import { CommentStatus } from "@/src/generated/prisma/enums";
import {
  COMMENT_MODERATION_REASON_MAX,
  COMMENT_MODERATION_MESSAGES,
} from "@/src/lib/constants/comment-moderation.constants";
import { commentIdSchema } from "@/src/lib/validations/comment.schema";

export const COMMENT_MODERATION_ACTIONS = [
  "approve",
  "reject",
  "spam",
  "delete",
] as const;

export type CommentModerationAction =
  (typeof COMMENT_MODERATION_ACTIONS)[number];

const MAX_SELECTION = 100;
const SEARCH_MAX_LENGTH = 100;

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
export const commentModerationParamsSchema = z.object({
  status: z.preprocess(
    firstValue,
    z.enum(CommentStatus).optional().catch(undefined),
  ),
  deleted: z.preprocess(
    firstValue,
    z.enum(["1"]).optional().catch(undefined),
  ),
  q: z
    .preprocess(
      firstValue,
      z.string().trim().max(SEARCH_MAX_LENGTH).optional().catch(undefined),
    )
    .transform((value) => (value === "" ? undefined : value)),
  page: z.preprocess(
    firstValue,
    z.coerce.number().int().min(1).max(10000).catch(1),
  ),
});

export type CommentModerationParams = z.infer<
  typeof commentModerationParamsSchema
>;

// The reason is optional and only meaningful for a rejection. Tabs and line
// breaks become spaces, then the length is checked.
const moderationReasonSchema = z
  .string()
  .transform((value) => value.normalize("NFKC").replace(/\s+/g, " ").trim())
  .refine(
    (value) => value.length <= COMMENT_MODERATION_REASON_MAX,
    `دلیل نباید بیشتر از ${COMMENT_MODERATION_REASON_MAX} نویسه باشد.`,
  )
  .optional();

export const moderateCommentsInputSchema = z
  .object({
    ids: z
      .array(commentIdSchema)
      .min(1, COMMENT_MODERATION_MESSAGES.invalidInput)
      .max(MAX_SELECTION, COMMENT_MODERATION_MESSAGES.invalidInput)
      .refine(
        (ids) => new Set(ids).size === ids.length,
        COMMENT_MODERATION_MESSAGES.invalidInput,
      ),
    action: z.enum(COMMENT_MODERATION_ACTIONS),
    reason: moderationReasonSchema,
  })
  .superRefine((value, ctx) => {
    if (value.action !== "reject" && value.reason !== undefined) {
      ctx.addIssue({
        code: "custom",
        path: ["reason"],
        message: "دلیل فقط برای رد کردن دیدگاه کاربرد دارد.",
      });
    }
  });

export type ModerateCommentsInput = z.infer<typeof moderateCommentsInputSchema>;
