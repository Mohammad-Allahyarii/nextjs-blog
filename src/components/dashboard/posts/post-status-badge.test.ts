import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";

describe("PostStatusBadge", () => {
  it("renders the label of every status", () => {
    for (const status of Object.values(PostStatus)) {
      const html = renderToStaticMarkup(
        createElement(PostStatusBadge, { status }),
      );

      expect(html, status).toContain(POST_STATUS_LABELS[status]);
    }
  });
});
