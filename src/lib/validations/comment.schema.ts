import { z } from "zod";

import { COMMENT_BODY } from "@/src/lib/constants/comments.constants";

// Tabs and line breaks are allowed in a comment, every other control character
// is not.
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

// Prisma Int is 32-bit, so the upper bound is Int max.
export const commentIdSchema = z.number().int().positive().max(2147483647);

// The body arrives from the browser: normalize the line breaks, trim it, then
// check the length and the characters.
export const commentBodySchema = z
  .string({ error: "متن دیدگاه را بنویسید." })
  .transform((value) => value.replace(/\r\n/g, "\n").trim())
  .pipe(
    z
      .string()
      .min(COMMENT_BODY.min, "دیدگاه باید دست‌کم ۲ نویسه باشد.")
      .max(COMMENT_BODY.max, "دیدگاه نباید بیشتر از ۲۰۰۰ نویسه باشد.")
      .refine(
        (value) => !CONTROL_CHARS.test(value),
        "دیدگاه شامل نویسه‌های نامعتبر است.",
      ),
  );

export const createCommentInputSchema = z.object({
  postId: commentIdSchema,
  parentId: commentIdSchema.optional(),
  body: commentBodySchema,
});

export const loadCommentsInputSchema = z.object({
  postId: commentIdSchema,
  cursor: commentIdSchema.nullable().optional(),
});

// A delete carries one id and nothing else: the row itself is re-read on the
// server, so the browser can never choose the author or the post.
export const deleteCommentInputSchema = z.object({
  commentId: commentIdSchema,
});

export type CreateCommentInput = z.infer<typeof createCommentInputSchema>;
export type LoadCommentsInput = z.infer<typeof loadCommentsInputSchema>;
export type DeleteCommentInput = z.infer<typeof deleteCommentInputSchema>;
