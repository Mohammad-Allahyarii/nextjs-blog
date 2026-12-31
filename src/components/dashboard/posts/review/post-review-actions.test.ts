import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import PostReviewActions from "@/src/components/dashboard/posts/review/post-review-actions";
import { PostStatus } from "@/src/generated/prisma/enums";

vi.mock("@/src/app/dashboard/admin/posts/actions", () => ({
  approvePostAction: vi.fn(),
  rejectPostAction: vi.fn(),
  takedownPostAction: vi.fn(),
}));

vi.mock("@/src/components/ui/toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

function render(status: PostStatus): string {
  return renderToStaticMarkup(
    createElement(PostReviewActions, { postId: 12, status }),
  );
}

describe("PostReviewActions", () => {
  it("offers approval and rejection for a pending post", () => {
    const html = render(PostStatus.PENDING);

    expect(html).toContain("تأیید و انتشار");
    expect(html).toContain("رد مقاله");
    expect(html).not.toContain("خارج کردن از انتشار");
  });

  it("puts the primary action last and the group at the inline end", () => {
    const html = render(PostStatus.PENDING);
    const rejectIndex = html.indexOf("رد مقاله");
    const approveIndex = html.indexOf("تأیید و انتشار");

    expect(html).toContain("flex flex-wrap items-center justify-end gap-2.5");
    expect(rejectIndex).toBeGreaterThan(-1);
    expect(approveIndex).toBeGreaterThan(rejectIndex);
    expect(html).not.toContain("sm:flex-row");
  });

  it("keeps the single take-down action at the inline end", () => {
    const html = render(PostStatus.PUBLISHED);

    expect(html).toContain("flex flex-wrap items-center justify-end gap-2.5");
  });

  it("offers only the take-down for a published post", () => {
    const html = render(PostStatus.PUBLISHED);

    expect(html).toContain("خارج کردن از انتشار");
    expect(html).not.toContain("رد مقاله");
    expect(html).not.toContain("تأیید و انتشار");
  });

  it("renders nothing for a post that is not waiting or published", () => {
    for (const status of [
      PostStatus.DRAFT,
      PostStatus.REJECTED,
      PostStatus.ARCHIVED,
    ]) {
      expect(render(status)).toBe("");
    }
  });
});
