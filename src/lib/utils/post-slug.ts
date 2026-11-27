import { randomBytes } from "node:crypto";

import { GENERATED_SLUG_PREFIX } from "@/src/lib/constants/post.constants";

/** Random Latin slug, used when the author does not type one. */
export function generatePostSlug(): string {
  return `${GENERATED_SLUG_PREFIX}${randomBytes(6).toString("hex")}`;
}
