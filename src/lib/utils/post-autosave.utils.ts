// Pure rules of draft autosave, free of React so they can be unit tested.

import { PostStatus } from "@/src/generated/prisma/enums";

export type AutosaveEligibilityInput = {
  mode: "create" | "edit";
  /** Current status of the stored post; null while a new post is not created yet. */
  status: PostStatus | null;
};

/**
 * Only a new post and an existing DRAFT may be autosaved. PENDING, REJECTED,
 * PUBLISHED and ARCHIVED posts are never touched by autosave.
 */
export function isAutosaveEligible({
  mode,
  status,
}: AutosaveEligibilityInput): boolean {
  if (status === PostStatus.ARCHIVED) return false;

  if (mode === "create") {
    return status === null || status === PostStatus.DRAFT;
  }

  return status === PostStatus.DRAFT;
}

/** The manual save action for the current post; a stored id must never create again. */
export function getManualSaveAction(postId: string | null): "create" | "update" {
  return postId === null ? "create" : "update";
}

/** The fixed message shown when an autosave conflict stops background saving. */
export const AUTOSAVE_CONFLICT_MESSAGE =
  "این مقاله در جای دیگری تغییر کرده است. متن شما از بین نمی‌رود؛ صفحه را دوباره بارگذاری کنید.";
