// Pure helpers behind the unsaved-changes guard. They are kept free of React so
// the dirty decision can be unit tested without mounting the post form.

export type PostFormValues = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  categoryId: string;
  coverImage: string;
  tagIds: readonly number[];
};

/**
 * Reads the fields the guard cares about from a form snapshot. Every value is
 * coerced to a string so the helper never has to trust FormData types.
 */
export function readPostFormValues(formData: FormData): PostFormValues {
  const tagIds: number[] = [];
  for (const value of formData.getAll("tagIds")) {
    if (typeof value === "string" && /^\d+$/.test(value)) {
      tagIds.push(Number(value));
    }
  }

  return {
    title: readString(formData, "title"),
    slug: readString(formData, "slug"),
    excerpt: readString(formData, "excerpt"),
    content: readString(formData, "content"),
    categoryId: readString(formData, "categoryId"),
    coverImage: readString(formData, "coverImage"),
    tagIds,
  };
}

function readString(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/**
 * Normalizes text the way the editor's Markdown serialization does, so a form
 * that differs only by trailing whitespace or a line ending is treated as clean.
 * Trailing whitespace is invisible in the rendered post, so it never counts.
 */
export function normalizePostFormText(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .trimEnd();
}

/**
 * Compares two snapshots field by field. Tags are compared as sets, so the order
 * in which they were added does not matter, and reverting a change makes the
 * form clean again.
 */
export function isPostFormDirty(
  current: PostFormValues,
  initial: PostFormValues,
): boolean {
  if (
    normalizePostFormText(current.title) !==
    normalizePostFormText(initial.title)
  ) {
    return true;
  }
  if (
    normalizePostFormText(current.slug) !==
    normalizePostFormText(initial.slug)
  ) {
    return true;
  }
  if (
    normalizePostFormText(current.excerpt) !==
    normalizePostFormText(initial.excerpt)
  ) {
    return true;
  }
  if (
    normalizePostFormText(current.content) !==
    normalizePostFormText(initial.content)
  ) {
    return true;
  }
  if (current.categoryId !== initial.categoryId) return true;
  if (current.coverImage !== initial.coverImage) return true;

  const currentTags = new Set(current.tagIds);
  const initialTags = new Set(initial.tagIds);
  if (currentTags.size !== initialTags.size) return true;
  for (const tagId of currentTags) {
    if (!initialTags.has(tagId)) return true;
  }

  return false;
}
