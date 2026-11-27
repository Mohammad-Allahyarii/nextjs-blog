import { z } from "zod";

import { POST_CONTENT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";

// Rejects control characters except tab, line feed and carriage return.
const FORBIDDEN_CONTROL_CHARS = /(?![\t\n\r])\p{Cc}/u;

export const postContentSchema = z
  .string()
  .trim()
  .min(1, "متن مقاله نباید خالی باشد.")
  .max(POST_CONTENT_MAX_LENGTH, "متن مقاله بیش از حد طولانی است.")
  .refine(
    (value) => !FORBIDDEN_CONTROL_CHARS.test(value),
    "متن مقاله شامل نویسه‌های نامعتبر است.",
  );
