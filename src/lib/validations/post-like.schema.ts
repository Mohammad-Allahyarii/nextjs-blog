import { z } from "zod";

import { commentIdSchema } from "@/src/lib/validations/comment.schema";

// The action receives the post id from the browser as a string, so it is turned
// into a number here and then checked against the same Int bounds as a comment.
const POST_ID_DIGITS = /^[1-9][0-9]{0,9}$/;

// `liked` is the desired state, not a toggle, so a repeated call is harmless.
export const setPostLikeInputSchema = z.object({
  postId: z
    .string({ error: "شناسه مقاله معتبر نیست." })
    .regex(POST_ID_DIGITS, "شناسه مقاله معتبر نیست.")
    .transform(Number)
    .pipe(commentIdSchema),
  liked: z.boolean({ error: "وضعیت پسند معتبر نیست." }),
});

export type SetPostLikeInput = z.infer<typeof setPostLikeInputSchema>;
