import { describe, expect, it } from "vitest";

import { PostStatus } from "@/src/generated/prisma/enums";
import {
  REVIEW_AUDIT_ACTIONS,
  REVIEW_REQUIRED_STATUS,
  buildReviewFields,
} from "@/src/lib/post-review";

const NOW = new Date("2026-03-04T05:06:07.000Z");
const PUBLISHED_AT = new Date("2026-01-02T03:04:05.000Z");
const REVIEWER_ID = "user_reviewer";
const REASON = "دلیل رد مقاله";

describe("REVIEW_REQUIRED_STATUS", () => {
  it("lists the status each decision starts from", () => {
    expect(REVIEW_REQUIRED_STATUS).toEqual({
      approve: PostStatus.PENDING,
      reject: PostStatus.PENDING,
      takedown: PostStatus.PUBLISHED,
    });
  });
});

describe("REVIEW_AUDIT_ACTIONS", () => {
  it("names one audit action per decision", () => {
    expect(REVIEW_AUDIT_ACTIONS).toEqual({
      approve: "post:approve",
      reject: "post:reject",
      takedown: "post:takedown",
    });
  });
});

describe("buildReviewFields approve", () => {
  it("publishes the post with the review fields and clears the rejection", () => {
    const fields = buildReviewFields({
      decision: "approve",
      currentPublishedAt: null,
      reviewerId: REVIEWER_ID,
      reason: null,
      now: NOW,
    });

    expect(fields).toEqual({
      status: PostStatus.PUBLISHED,
      publishedAt: NOW,
      rejectionReason: null,
      reviewedAt: NOW,
      reviewedById: REVIEWER_ID,
    });
  });

  it("keeps the first publish date of a post that already had one", () => {
    const fields = buildReviewFields({
      decision: "approve",
      currentPublishedAt: PUBLISHED_AT,
      reviewerId: REVIEWER_ID,
      reason: null,
      now: NOW,
    });

    expect(fields).toMatchObject({
      status: PostStatus.PUBLISHED,
      publishedAt: PUBLISHED_AT,
    });
  });
});

describe("buildReviewFields reject", () => {
  it("stores the reason and the review fields without touching the publish date", () => {
    const fields = buildReviewFields({
      decision: "reject",
      currentPublishedAt: PUBLISHED_AT,
      reviewerId: REVIEWER_ID,
      reason: REASON,
      now: NOW,
    });

    expect(fields).toEqual({
      status: PostStatus.REJECTED,
      rejectionReason: REASON,
      reviewedAt: NOW,
      reviewedById: REVIEWER_ID,
    });
    expect(fields).not.toHaveProperty("publishedAt");
  });

  it("throws without a reason", () => {
    for (const reason of [null, "", "   "]) {
      expect(() =>
        buildReviewFields({
          decision: "reject",
          currentPublishedAt: null,
          reviewerId: REVIEWER_ID,
          reason,
          now: NOW,
        }),
      ).toThrow();
    }
  });
});

describe("buildReviewFields takedown", () => {
  it("stores the reason and the review fields without touching the publish date", () => {
    const fields = buildReviewFields({
      decision: "takedown",
      currentPublishedAt: PUBLISHED_AT,
      reviewerId: REVIEWER_ID,
      reason: REASON,
      now: NOW,
    });

    expect(fields).toEqual({
      status: PostStatus.REJECTED,
      rejectionReason: REASON,
      reviewedAt: NOW,
      reviewedById: REVIEWER_ID,
    });
    expect(fields).not.toHaveProperty("publishedAt");
  });

  it("throws without a reason", () => {
    for (const reason of [null, "", "   "]) {
      expect(() =>
        buildReviewFields({
          decision: "takedown",
          currentPublishedAt: PUBLISHED_AT,
          reviewerId: REVIEWER_ID,
          reason,
          now: NOW,
        }),
      ).toThrow();
    }
  });
});
