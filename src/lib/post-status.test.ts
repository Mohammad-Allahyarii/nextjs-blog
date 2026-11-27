import { describe, expect, it } from "vitest";

import { PostStatus } from "@/src/generated/prisma/enums";
import {
  buildStatusFields,
  canAuthorEdit,
  isSlugLocked,
  resolvePublishStatus,
  type AuthorTargetStatus,
  type PostSaveIntent,
} from "@/src/lib/post-status";

const ALL_STATUSES = [
  null,
  PostStatus.DRAFT,
  PostStatus.PENDING,
  PostStatus.PUBLISHED,
  PostStatus.REJECTED,
  PostStatus.ARCHIVED,
] as const satisfies ReadonlyArray<PostStatus | null>;

const BOOLEAN_CHOICES = [true, false] as const;

type StatusCase = {
  intent: PostSaveIntent;
  currentStatus: PostStatus | null;
  canPublish: boolean;
  requireApproval: boolean;
  expected: AuthorTargetStatus;
};

// Every expectation below is declared from the product rules, not derived from
// the implementation, so the table fails if the two ever disagree.
const draftIntentCases: StatusCase[] = ALL_STATUSES.flatMap((currentStatus) =>
  BOOLEAN_CHOICES.flatMap((canPublish) =>
    BOOLEAN_CHOICES.map((requireApproval) => ({
      intent: "draft" as const,
      currentStatus,
      canPublish,
      requireApproval,
      expected: PostStatus.DRAFT,
    })),
  ),
);

const exemptAuthorCases: StatusCase[] = ALL_STATUSES.flatMap((currentStatus) =>
  BOOLEAN_CHOICES.map((requireApproval) => ({
    intent: "submit" as const,
    currentStatus,
    canPublish: true,
    requireApproval,
    expected: PostStatus.PUBLISHED,
  })),
);

const approvalRequiredCases: StatusCase[] = ALL_STATUSES.map((currentStatus) => ({
  intent: "submit",
  currentStatus,
  canPublish: false,
  requireApproval: true,
  expected: PostStatus.PENDING,
}));

// With approval off a rejected post is the only one that still needs a review.
const approvalOffCases: StatusCase[] = [
  ...ALL_STATUSES.filter((status) => status !== PostStatus.REJECTED).map(
    (currentStatus) => ({
      intent: "submit" as const,
      currentStatus,
      canPublish: false,
      requireApproval: false,
      expected: PostStatus.PUBLISHED,
    }),
  ),
  {
    intent: "submit",
    currentStatus: PostStatus.REJECTED,
    canPublish: false,
    requireApproval: false,
    expected: PostStatus.PENDING,
  },
];

const ALL_CASES: StatusCase[] = [
  ...draftIntentCases,
  ...exemptAuthorCases,
  ...approvalRequiredCases,
  ...approvalOffCases,
];

const NOW = new Date("2026-01-02T03:04:05.000Z");
const EARLIER = new Date("2025-05-06T07:08:09.000Z");

describe("resolvePublishStatus", () => {
  it("maps every combination of intent, status and settings", () => {
    expect(ALL_CASES).toHaveLength(48);

    for (const testCase of ALL_CASES) {
      expect(
        resolvePublishStatus({
          intent: testCase.intent,
          currentStatus: testCase.currentStatus,
          canPublish: testCase.canPublish,
          requireApproval: testCase.requireApproval,
        }),
        `${testCase.intent} / ${testCase.currentStatus} / canPublish=${testCase.canPublish} / requireApproval=${testCase.requireApproval}`,
      ).toBe(testCase.expected);
    }
  });

  it("returns DRAFT for the draft intent whatever the other inputs are", () => {
    for (const currentStatus of ALL_STATUSES) {
      for (const canPublish of BOOLEAN_CHOICES) {
        for (const requireApproval of BOOLEAN_CHOICES) {
          expect(
            resolvePublishStatus({
              intent: "draft",
              currentStatus,
              canPublish,
              requireApproval,
            }),
          ).toBe(PostStatus.DRAFT);
        }
      }
    }
  });

  it("publishes a submit from an exempt author even when approval is required", () => {
    for (const currentStatus of ALL_STATUSES) {
      expect(
        resolvePublishStatus({
          intent: "submit",
          currentStatus,
          canPublish: true,
          requireApproval: true,
        }),
      ).toBe(PostStatus.PUBLISHED);
    }
  });

  it("sends a rejected resubmission to PENDING for a non-exempt author", () => {
    expect(
      resolvePublishStatus({
        intent: "submit",
        currentStatus: PostStatus.REJECTED,
        canPublish: false,
        requireApproval: false,
      }),
    ).toBe(PostStatus.PENDING);

    expect(
      resolvePublishStatus({
        intent: "submit",
        currentStatus: PostStatus.REJECTED,
        canPublish: false,
        requireApproval: true,
      }),
    ).toBe(PostStatus.PENDING);
  });

  it("sends a non-exempt submit to PENDING when approval is on", () => {
    for (const currentStatus of [
      PostStatus.DRAFT,
      PostStatus.PENDING,
      PostStatus.PUBLISHED,
    ] as const) {
      expect(
        resolvePublishStatus({
          intent: "submit",
          currentStatus,
          canPublish: false,
          requireApproval: true,
        }),
      ).toBe(PostStatus.PENDING);
    }
  });

  it("publishes a non-exempt submit when approval is off", () => {
    for (const currentStatus of [
      null,
      PostStatus.DRAFT,
      PostStatus.PENDING,
      PostStatus.PUBLISHED,
    ] as const) {
      expect(
        resolvePublishStatus({
          intent: "submit",
          currentStatus,
          canPublish: false,
          requireApproval: false,
        }),
      ).toBe(PostStatus.PUBLISHED);
    }
  });
});

describe("buildStatusFields", () => {
  it("writes only the status for a draft and keeps the review fields", () => {
    const result = buildStatusFields(PostStatus.DRAFT, null, NOW);

    expect(result).toEqual({ status: PostStatus.DRAFT });
    expect(Object.keys(result)).toEqual(["status"]);
  });

  it("stamps publishedAt with now when the post was never published", () => {
    const result = buildStatusFields(PostStatus.PUBLISHED, null, NOW);

    expect(result.publishedAt).toBe(NOW);
  });

  it("keeps the original publishedAt on a later publish", () => {
    const result = buildStatusFields(PostStatus.PUBLISHED, EARLIER, NOW);

    expect(result.publishedAt).toBe(EARLIER);
  });

  it("never writes publishedAt for a pending post", () => {
    const result = buildStatusFields(PostStatus.PENDING, EARLIER, NOW);

    expect(result).not.toHaveProperty("publishedAt");
  });

  it("clears every review field for a pending post", () => {
    const result = buildStatusFields(PostStatus.PENDING, null, NOW);

    expect(result).toEqual({
      status: PostStatus.PENDING,
      rejectionReason: null,
      reviewedAt: null,
      reviewedById: null,
    });
  });

  it("clears every review field for a published post", () => {
    const result = buildStatusFields(PostStatus.PUBLISHED, EARLIER, NOW);

    expect(result).toEqual({
      status: PostStatus.PUBLISHED,
      publishedAt: EARLIER,
      rejectionReason: null,
      reviewedAt: null,
      reviewedById: null,
    });
  });
});

describe("canAuthorEdit", () => {
  it("allows every status except archived", () => {
    expect(canAuthorEdit(PostStatus.ARCHIVED)).toBe(false);

    for (const status of [
      PostStatus.DRAFT,
      PostStatus.PENDING,
      PostStatus.PUBLISHED,
      PostStatus.REJECTED,
    ] as const) {
      expect(canAuthorEdit(status)).toBe(true);
    }
  });
});

describe("isSlugLocked", () => {
  it("locks the slug once the post has been published", () => {
    expect(isSlugLocked(EARLIER)).toBe(true);
  });

  it("leaves the slug editable while the post was never published", () => {
    expect(isSlugLocked(null)).toBe(false);
  });
});
