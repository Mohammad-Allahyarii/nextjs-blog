import { z } from "zod";

import { postIdSchema } from "@/src/lib/validations/post.schema";

const CONTROL_CHARS = /\p{Cc}/u;
const REASON_MIN_LENGTH = 5;
const REASON_MAX_LENGTH = 500;

const REASON_MIN_MESSAGE = "دلیل باید دست‌کم ۵ نویسه باشد.";
const REASON_MAX_MESSAGE = "دلیل نباید بیشتر از ۵۰۰ نویسه باشد.";
const REASON_CONTROL_MESSAGE = "دلیل شامل نویسه‌های نامعتبر است.";

// Tabs and line breaks become spaces, so a control character that is left is a real one.
const normalizeReason = (value: string): string =>
  value.normalize("NFKC").replace(/\s+/g, " ").trim();

export const reviewReasonSchema = z
  .string({ error: REASON_MIN_MESSAGE })
  .transform(normalizeReason)
  .pipe(
    z
      .string()
      .min(REASON_MIN_LENGTH, REASON_MIN_MESSAGE)
      .max(REASON_MAX_LENGTH, REASON_MAX_MESSAGE)
      .refine((value) => !CONTROL_CHARS.test(value), REASON_CONTROL_MESSAGE),
  );

export const approvePostInputSchema = z.object({ id: postIdSchema });

export const featuredPostInputSchema = z.object({ id: postIdSchema });

export const reviewPostInputSchema = z.object({
  id: postIdSchema,
  reason: reviewReasonSchema,
});

export type ApprovePostInput = z.infer<typeof approvePostInputSchema>;
export type ReviewPostInput = z.infer<typeof reviewPostInputSchema>;
