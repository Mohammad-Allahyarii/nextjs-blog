import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import StaffPostsToolbar from "@/src/components/dashboard/posts/review/staff-posts-toolbar";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import { STAFF_POSTS_PATH } from "@/src/lib/constants/staff-post-routes.constants";

// The filter form starts the progress bar on submit, which needs a provider
// in the browser only.
vi.mock("@bprogress/next", () => ({
  useProgress: () => ({ start: vi.fn() }),
}));

vi.mock("next/link", async () => {
  const { createElement: create } = await import("react");

  return {
    default: ({
      href,
      children,
      ...rest
    }: {
      href: string;
      children?: ReactNode;
    } & Record<string, unknown>) => create("a", { href, ...rest }, children),
  };
});

type ToolbarProps = {
  defaultQuery?: string;
  defaultStatus?: PostStatus;
};

function render(props: ToolbarProps = {}): string {
  return renderToStaticMarkup(createElement(StaffPostsToolbar, props));
}

function activeTab(html: string): string {
  return (
    html.match(/<a[^>]*aria-current="page"[^>]*>[\s\S]*?<\/a>/)?.[0] ?? ""
  );
}

describe("StaffPostsToolbar", () => {
  it("renders the search field", () => {
    const html = render();

    expect(html).toContain('name="q"');
    expect(html).toContain('placeholder="جستجو در عنوان مقاله‌ها"');
  });

  it("renders one status tab per label plus the all tab and no status select", () => {
    const html = render();

    expect(html).not.toContain("<select");
    expect(html).toContain("همه‌ی وضعیت‌ها");

    for (const label of Object.values(POST_STATUS_LABELS)) {
      expect(html.split(`>${label}<`).length - 1).toBe(1);
    }

    expect(html.indexOf("همه‌ی وضعیت‌ها")).toBeLessThan(
      html.indexOf(POST_STATUS_LABELS.DRAFT),
    );
  });

  it("marks the chosen status tab as current", () => {
    const html = render({ defaultStatus: PostStatus.PENDING });

    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(activeTab(html)).toContain(POST_STATUS_LABELS.PENDING);
  });

  it("marks the all tab as current when there is no status filter", () => {
    const html = render();

    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(activeTab(html)).toContain("همه‌ی وضعیت‌ها");
  });

  it("keeps the query in every tab href and resets the page", () => {
    const html = render({
      defaultQuery: "react",
      defaultStatus: PostStatus.PENDING,
    });

    expect(html).toContain(`href="${STAFF_POSTS_PATH}?q=react"`);
    expect(html).toContain(
      `href="${STAFF_POSTS_PATH}?q=react&amp;status=PENDING"`,
    );
    expect(html).not.toContain("page=");
  });

  it("prefills the search box and keeps the status on submit", () => {
    const html = render({
      defaultQuery: "react",
      defaultStatus: PostStatus.PENDING,
    });

    expect(html).toContain('value="react"');
    expect(html).toContain('type="hidden" name="status" value="PENDING"');
  });

  it("adds no hidden status field when there is no status filter", () => {
    const html = render();

    expect(html).not.toContain('type="hidden" name="status"');
  });
});
