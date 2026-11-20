// Latin slugs only: lowercase a-z, digits and single hyphens between groups.
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Lowercase, turn spaces and underscores into hyphens, collapse repeated hyphens, trim hyphens.
export function normalizeSlug(value: string): string {
  return value
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}
