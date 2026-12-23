import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";

function render(status: PostStatus): string {
  return renderToStaticMarkup(createElement(PostStatusBadge, { status }));
}

describe("PostStatusBadge", () => {
  it("renders the label of every status", () => {
    for (const status of Object.values(PostStatus)) {
      expect(render(status), status).toContain(POST_STATUS_LABELS[status]);
    }
  });

  it("uses distinct semantic tokens for statuses and never primary", () => {
    const draft = render(PostStatus.DRAFT);
    const pending = render(PostStatus.PENDING);
    const published = render(PostStatus.PUBLISHED);
    const rejected = render(PostStatus.REJECTED);

    expect(draft).toContain("bg-surface-muted");
    expect(pending).toContain("bg-warning-soft");
    expect(published).toContain("bg-success-soft");
    expect(rejected).toContain("bg-danger-soft");

    for (const status of Object.values(PostStatus)) {
      expect(render(status), status).not.toContain("primary");
    }
  });
});
