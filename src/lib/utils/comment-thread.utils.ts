import type { CommentNodeDto } from "@/src/lib/types/comment.types";

/**
 * Replaces a thread by its root id, or adds it as a new one. Order is kept, so
 * a patched thread does not jump to another place in the list.
 */
export function upsertCommentThread(
  threads: readonly CommentNodeDto[],
  thread: CommentNodeDto,
): CommentNodeDto[] {
  const index = threads.findIndex((item) => item.id === thread.id);

  if (index === -1) return [thread, ...threads];

  const next = [...threads];
  next[index] = thread;
  return next;
}

/** Drops a thread the server no longer has anything to show for. */
export function removeCommentThread(
  threads: readonly CommentNodeDto[],
  rootId: number,
): CommentNodeDto[] {
  return threads.filter((thread) => thread.id !== rootId);
}

/**
 * Merges a fresh server page into the threads already on screen, by id. A page
 * the viewer loaded with "load more" is never dropped, so the merge only
 * replaces the threads the page carries and adds the new ones in id order,
 * which is the order the server itself uses for roots (newest first).
 */
export function mergeCommentsPage(
  threads: readonly CommentNodeDto[],
  page: readonly CommentNodeDto[],
): CommentNodeDto[] {
  const pageById = new Map(page.map((thread) => [thread.id, thread]));
  const merged = threads.map((thread) => pageById.get(thread.id) ?? thread);
  const known = new Set(threads.map((thread) => thread.id));

  for (const thread of page) {
    if (!known.has(thread.id)) merged.push(thread);
  }

  return merged.sort((a, b) => b.id - a.id);
}
