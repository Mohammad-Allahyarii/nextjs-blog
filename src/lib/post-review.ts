import type { PostStatus } from "@/src/generated/prisma/enums";
import type { AuditAction } from "@/src/lib/constants/audit.constants";

export type ReviewDecision = "approve" | "reject" | "takedown";

/** Status a post must already have before the decision can be applied to it. */
export const REVIEW_REQUIRED_STATUS: Record<ReviewDecision, PostStatus> = {
  approve: "PENDING",
  reject: "PENDING",
  takedown: "PUBLISHED",
};

/** Audit action recorded for each decision. */
export const REVIEW_AUDIT_ACTIONS = {
  approve: "post:approve",
  reject: "post:reject",
  takedown: "post:takedown",
} as const satisfies Record<ReviewDecision, AuditAction>;

export type BuildReviewFieldsInput = {
  decision: ReviewDecision;
  /** Publish date already stored on the post, if any. */
  currentPublishedAt: Date | null;
  reviewerId: string;
  /** Required for reject and takedown; ignored by approve. */
  reason: string | null;
  now: Date;
};

export type ApproveReviewFields = {
  status: PostStatus;
  publishedAt: Date;
  rejectionReason: null;
  reviewedAt: Date;
  reviewedById: string;
};

/** No `publishedAt` key on purpose: a rejection keeps the stored value. */
export type RejectReviewFields = {
  status: PostStatus;
  rejectionReason: string;
  reviewedAt: Date;
  reviewedById: string;
};

export type ReviewFields = ApproveReviewFields | RejectReviewFields;

/**
 * Fields written when staff apply a decision.
 *
 * The first publish date is never moved, so a post that comes back keeps its
 * original publish date (and therefore its locked slug).
 */
export function buildReviewFields({
  decision,
  currentPublishedAt,
  reviewerId,
  reason,
  now,
}: BuildReviewFieldsInput): ReviewFields {
  if (decision === "approve") {
    return {
      status: "PUBLISHED",
      publishedAt: currentPublishedAt ?? now,
      rejectionReason: null,
      reviewedAt: now,
      reviewedById: reviewerId,
    };
  }

  // The action validates the reason first; reaching this without one is a bug.
  if (reason === null || reason.trim() === "") {
    throw new Error(`a reason is required to ${decision} a post`);
  }

  return {
    status: "REJECTED",
    rejectionReason: reason,
    reviewedAt: now,
    reviewedById: reviewerId,
  };
}
