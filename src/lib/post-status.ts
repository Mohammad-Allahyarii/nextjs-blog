import { PostStatus } from "@/src/generated/prisma/enums";

export type PostSaveIntent = "draft" | "submit";

/** Statuses that an author can reach by saving a post. */
export type AuthorTargetStatus =
  | typeof PostStatus.DRAFT
  | typeof PostStatus.PENDING
  | typeof PostStatus.PUBLISHED;

export type ResolvePublishStatusInput = {
  intent: PostSaveIntent;
  /** Status stored in the database. Null when the post is being created. */
  currentStatus: PostStatus | null;
  /** True when the author has the permission post:publish (exempt from approval). */
  canPublish: boolean;
  /** Value of SiteSetting.requirePostApproval. */
  requireApproval: boolean;
};

export function resolvePublishStatus({
  intent,
  currentStatus,
  canPublish,
  requireApproval,
}: ResolvePublishStatusInput): AuthorTargetStatus {
  if (intent === "draft") {
    return PostStatus.DRAFT;
  }
  if (canPublish) {
    return PostStatus.PUBLISHED;
  }
  // A rejected post must always be reviewed again, whatever the approval setting is.
  if (currentStatus === PostStatus.REJECTED) {
    return PostStatus.PENDING;
  }
  return requireApproval ? PostStatus.PENDING : PostStatus.PUBLISHED;
}

export type PostStatusFields = {
  status: AuthorTargetStatus;
  publishedAt?: Date;
  rejectionReason?: null;
  reviewedAt?: null;
  reviewedById?: null;
};

/**
 * Fields to write when an author moves a post to `target`.
 * Draft keeps the review fields. Pending and published clear them, because the post
 * is going to be (or no longer needs to be) reviewed again.
 */
export function buildStatusFields(
  target: AuthorTargetStatus,
  currentPublishedAt: Date | null,
  now: Date,
): PostStatusFields {
  if (target === PostStatus.DRAFT) {
    return { status: target };
  }
  const cleared = { rejectionReason: null, reviewedAt: null, reviewedById: null } as const;
  if (target === PostStatus.PUBLISHED) {
    return { status: target, publishedAt: currentPublishedAt ?? now, ...cleared };
  }
  return { status: target, ...cleared };
}

export function canAuthorEdit(status: PostStatus): boolean {
  return status !== PostStatus.ARCHIVED;
}

export function isSlugLocked(publishedAt: Date | null): boolean {
  return publishedAt !== null;
}
