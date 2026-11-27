import { defaultSchema } from "rehype-sanitize";
import type { Options as SanitizeSchema } from "rehype-sanitize";

export const POST_CONTENT_MAX_LENGTH = 50000;
export const POST_EXCERPT_MAX_LENGTH = 160;

// Images stay allowed by the schema, but the renderer checks every `src` again
// against our own Cloudinary account before anything is rendered.
// Only these URL protocols survive sanitizing for links and images.
export const POST_CONTENT_SANITIZE_SCHEMA: SanitizeSchema = {
  ...defaultSchema,
  protocols: {
    ...defaultSchema.protocols,
    href: ["http", "https", "mailto"],
    src: ["https"],
  },
};
