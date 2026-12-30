import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import AdminOverviewView from "@/src/components/dashboard/admin/admin-overview-view";
import { CommentStatus, PostStatus } from "@/src/generated/prisma/enums";
import { COMMENT_STATUS_LABELS } from "@/src/lib/constants/comment-status.constants";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import type {
  AdminOverview,
  CommentsStats,
  PostsStats,
  UsersStats,
} from "@/src/lib/types/admin-overview.types";

// The marker package throws outside the react-server condition, and the data
// layer behind getAuditTargetHref must never build a client in a test.
vi.mock("server-only", () => ({}));
vi.mock("@/src/lib/db", () => ({ db: {} }));
vi.mock("@/src/lib/dal", () => ({ requirePermission: vi.fn() }));
vi.mock("next/link", async () => {
  const { createElement: h } = await import("react");

  return {
    default: ({ href, children }: { href: string; children?: ReactNode }) =>
      h("a", { href }, children),
  };
});

const POSTS: PostsStats = {
  byStatus: {
    DRAFT: 2,
    PENDING: 3,
    PUBLISHED: 10,
    REJECTED: 1,
    ARCHIVED: 4,
  },
  publishedLast30Days: 6,
};

const COMMENTS: CommentsStats = {
  byStatus: {
    PENDING: 5,
    APPROVED: 7,
    REJECTED: 1,
    SPAM: 0,
  },
  last7Days: 9,
};

const USERS: UsersStats = {
  total: 40,
  banned: 2,
  last7Days: 5,
  last30Days: 12,
  dailySignups: Array.from({ length: 30 }, (_, index) => {
    const date = new Date(Date.UTC(2026, 10, 1 + index));
    return { day: date.toISOString().slice(0, 10), count: index };
  }),
};

function render(
  overview: AdminOverview,
  queueAccess = { posts: true, comments: true },
): string {
  return renderToStaticMarkup(
    createElement(AdminOverviewView, { overview, queueAccess }),
  );
}

describe("AdminOverviewView", () => {
  it("renders only the comments block for a moderator", () => {
    const html = render(
      {
        posts: null,
        comments: COMMENTS,
        users: null,
        recentAudit: null,
      },
      { posts: false, comments: true },
    );

    expect(html).toContain("نظرها");
    expect(html).toContain("در انتظار بررسی");
    expect(html).not.toContain("مقاله‌ها");
    expect(html).not.toContain("کاربران");
    expect(html).not.toContain("فعالیت‌های اخیر");
    expect(html).not.toContain("آماری برای نمایش نیست");
  });

  it("shows the empty state without a link when every block is null", () => {
    const html = render({
      posts: null,
      comments: null,
      users: null,
      recentAudit: null,
    });

    expect(html).toContain("آماری برای نمایش نیست");
    expect(html).not.toContain("<a ");
    expect(html).not.toContain("نظرها");
  });

  it("links the pending cards to the queues when the viewer may open them", () => {
    const html = render({
      posts: POSTS,
      comments: COMMENTS,
      users: null,
      recentAudit: null,
    });

    expect(html).toContain('href="/dashboard/admin/posts?status=PENDING"');
    expect(html).toContain('href="/dashboard/admin/comments?status=PENDING"');
    expect(html).toContain("رفتن به صف بررسی");
  });

  it("renders no queue link without the queue permission", () => {
    const html = render(
      {
        posts: POSTS,
        comments: COMMENTS,
        users: null,
        recentAudit: null,
      },
      { posts: false, comments: false },
    );

    expect(html).not.toContain('href="/dashboard/admin/posts?status=PENDING"');
    expect(html).not.toContain(
      'href="/dashboard/admin/comments?status=PENDING"',
    );
    expect(html).not.toContain("رفتن به صف بررسی");
    // The counts are still shown; only the link is gated.
    expect(html).toContain("مقاله‌ها");
    expect(html).toContain("نظرها");
  });

  it("renders the 30 row signup table with the users block", () => {
    const html = render({
      posts: null,
      comments: null,
      users: USERS,
      recentAudit: null,
    });

    expect((html.match(/<tr/g) ?? []).length).toBe(31);
    expect(html).toContain("کاربران");
    expect(html).toContain("ثبت‌نام روزانه");
  });

  it("renders the recent activity with its target link and no meta", () => {
    const html = render({
      posts: null,
      comments: null,
      users: null,
      recentAudit: [
        {
          id: 1,
          action: `post:takedown`,
          targetType: "post",
          targetId: "12",
          targetName: "—",
          targetHref: null,
          meta: { secret: "<script>alert(1)</script>" },
          createdAt: "2026-12-04T10:00:00.000Z",
          actor: null,
        },
      ],
    });

    expect(html).toContain("فعالیت‌های اخیر");
    expect(html).toContain('href="/dashboard/admin/audit-log"');
    expect(html).toContain('href="/dashboard/admin/posts/12"');
    expect(html).toContain("نامشخص");
    expect(html).toContain("برداشتن مقاله");
    expect(html).not.toContain("secret");
    expect(html).not.toContain("<script");
  });

  it("keeps stat cards in a two-column grid with semantic status tones", () => {
    const html = render(
      {
        posts: POSTS,
        comments: COMMENTS,
        users: null,
        recentAudit: null,
      },
      { posts: false, comments: false },
    );

    expect(html).toContain("grid-cols-2");
    expect(html).toContain("text-success");
    expect(html).toContain("text-warning");
    expect(html).toContain("text-danger");
    expect(html).not.toContain("text-primary");
  });

  it("renders every post and comment status label", () => {
    const html = render({
      posts: POSTS,
      comments: COMMENTS,
      users: null,
      recentAudit: null,
    });

    for (const status of Object.values(PostStatus)) {
      expect(html, status).toContain(POST_STATUS_LABELS[status]);
    }

    for (const status of Object.values(CommentStatus)) {
      expect(html, status).toContain(COMMENT_STATUS_LABELS[status]);
    }
  });
});
