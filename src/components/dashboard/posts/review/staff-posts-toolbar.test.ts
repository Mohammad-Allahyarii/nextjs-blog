import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import StaffPostsToolbar from "@/src/components/dashboard/posts/review/staff-posts-toolbar";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";

// The filter form starts the progress bar on submit, which needs a provider
// in the browser only.
vi.mock("@bprogress/next", () => ({
  useProgress: () => ({ start: vi.fn() }),
}));

type ToolbarProps = {
  defaultQuery?: string;
  defaultStatus?: PostStatus;
};

function render(props: ToolbarProps = {}): string {
  return renderToStaticMarkup(createElement(StaffPostsToolbar, props));
}

describe("StaffPostsToolbar", () => {
  it("renders the search field", () => {
    const html = render();

    expect(html).toContain('name="q"');
    expect(html).toContain('placeholder="جستجو در عنوان مقاله‌ها"');
  });

  it("renders one status option per label plus the empty first option", () => {
    const html = render();

    expect(html).toContain('name="status"');
    expect(html).toContain("همه‌ی وضعیت‌ها");

    for (const label of Object.values(POST_STATUS_LABELS)) {
      expect(html.split(`>${label}<`).length - 1).toBe(1);
    }

    expect(html.indexOf("همه‌ی وضعیت‌ها")).toBeLessThan(
      html.indexOf(POST_STATUS_LABELS.DRAFT),
    );
  });

  it("prefills the search box and selects the chosen status", () => {
    const html = render({
      defaultQuery: "react",
      defaultStatus: PostStatus.PENDING,
    });

    expect(html).toContain('value="react"');
    expect(html).toMatch(
      new RegExp(
        `<option[^>]*selected[^>]*>${POST_STATUS_LABELS.PENDING}</option>`,
      ),
    );
  });

  it("selects the empty option when there is no filter", () => {
    const html = render();

    expect(html).toMatch(/<option[^>]*selected[^>]*>همه‌ی وضعیت‌ها<\/option>/);
  });
});
