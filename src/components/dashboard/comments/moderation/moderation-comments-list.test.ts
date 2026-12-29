import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import ModerationCommentsList from "@/src/components/dashboard/comments/moderation/moderation-comments-list";
import type { CommentStatus } from "@/src/generated/prisma/enums";
import type { ModerationCommentListItem } from "@/src/lib/types/comment-moderation.types";

// The list imports the server action and browser-only providers; the test
// only checks the rendered markup.
vi.mock("@/src/app/dashboard/admin/comments/actions", () => ({
  moderateComments: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("@/src/components/ui/toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("next/link", async () => {
  const { createElement: h } = await import("react");

  return {
    default: ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children?: ReactNode;
    } & Record<string, unknown>) => h("a", { href, ...rest }, children),
  };
});

function item(
  id: number,
  status: CommentStatus,
  overrides: Partial<ModerationCommentListItem> = {},
): ModerationCommentListItem {
  return {
    id,
    body: `متن دیدگاه ${id}`,
    status,
    createdAt: new Date("2026-02-03T04:05:06.000Z"),
    deletedAt: null,
    depth: 0,
    moderatedAt: null,
    moderatorName: null,
    author: {
      id: `user-${id}`,
      name: `کاربر ${id}`,
      image: null,
      email: `user${id}@example.com`,
      banned: false,
    },
    post: { id: 10, title: `مقاله ${id}`, slug: `post-${id}` },
    parentSnippet: null,
    ...overrides,
  };
}

function render(
  items: ModerationCommentListItem[],
  deleted = false,
): string {
  return renderToStaticMarkup(
    createElement(ModerationCommentsList, { items, deleted }),
  );
}

function count(html: string, pattern: RegExp): number {
  return html.match(pattern)?.length ?? 0;
}

const approvePrimary = /<button[^>]*bg-primary-soft[^>]*>تأیید<\/button>/g;
const rejectPrimary = /<button[^>]*border-border-strong[^>]*>رد<\/button>/g;

function menuItem(label: string): RegExp {
  return new RegExp(`<button[^>]*w-full[^>]*>${label}<\\/button>`, "g");
}

describe("ModerationCommentsList row actions", () => {
  it("shows approve and reject as primary actions for a pending comment", () => {
    const html = render([item(1, "PENDING")]);

    // Once in the desktop table and once in the mobile card.
    expect(count(html, approvePrimary)).toBe(2);
    expect(count(html, rejectPrimary)).toBe(2);
    expect(count(html, menuItem("هرزنامه"))).toBe(2);
    expect(count(html, menuItem("حذف"))).toBe(2);
    expect(count(html, menuItem("رد"))).toBe(0);
  });

  it("shows only reject as the primary action for an approved comment", () => {
    const html = render([item(1, "APPROVED")]);

    expect(count(html, approvePrimary)).toBe(0);
    expect(count(html, rejectPrimary)).toBe(2);
    expect(count(html, menuItem("هرزنامه"))).toBe(2);
    expect(count(html, menuItem("حذف"))).toBe(2);
  });

  it("shows only approve as the primary action for a rejected comment", () => {
    const html = render([item(1, "REJECTED")]);

    expect(count(html, approvePrimary)).toBe(2);
    expect(count(html, rejectPrimary)).toBe(0);
    expect(count(html, menuItem("هرزنامه"))).toBe(2);
    expect(count(html, menuItem("حذف"))).toBe(2);
  });

  it("shows approve as the primary action for a spam comment", () => {
    const html = render([item(1, "SPAM")]);

    expect(count(html, approvePrimary)).toBe(2);
    expect(count(html, rejectPrimary)).toBe(0);
    expect(count(html, menuItem("هرزنامه"))).toBe(0);
    expect(count(html, menuItem("رد"))).toBe(2);
    expect(count(html, menuItem("حذف"))).toBe(2);
  });

  it("labels the more menu trigger", () => {
    const html = render([item(1, "PENDING")]);

    expect(count(html, /aria-label="عملیات بیشتر"/g)).toBe(2);
  });

  it("puts the delete item in the danger variant", () => {
    const html = render([item(1, "PENDING")]);

    expect(
      count(html, /<button[^>]*w-full[^>]*text-danger[^>]*>حذف<\/button>/g),
    ).toBe(2);
  });

  it("renders the author image through the shared avatar", () => {
    const image = "https://lh3.googleusercontent.com/a/photo";
    const html = render([
      item(1, "PENDING", {
        author: {
          id: "user-1",
          name: "سارا",
          image,
          email: "sara@example.com",
          banned: false,
        },
      }),
    ]);

    expect(html).toContain(`src="${image}"`);
    expect(html).toMatch(/referrerPolicy="no-referrer"/i);
  });
});

describe("ModerationCommentsList deleted view", () => {
  it("renders no actions and no checkboxes", () => {
    const html = render([item(1, "PENDING")], true);

    expect(html).not.toContain('type="checkbox"');
    expect(html).not.toContain("<button");
    expect(html).not.toContain('aria-label="عملیات بیشتر"');
  });
});
