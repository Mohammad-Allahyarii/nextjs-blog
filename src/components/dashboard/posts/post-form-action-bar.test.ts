import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import PostFormActionBar from "@/src/components/dashboard/posts/post-form-action-bar";
import type { PostSaveIntent } from "@/src/lib/post-status";

vi.mock("next/link", async () => {
  const { createElement: h } = await import("react");

  return {
    default: ({ href, children }: { href: string; children?: ReactNode }) =>
      h("a", { href }, children),
  };
});

function render(
  mode: "create" | "edit",
  showsDraftButton = true,
  primaryLabel = "انتشار",
  pending = false,
  pendingIntent: PostSaveIntent | null = null,
): string {
  return renderToStaticMarkup(
    createElement(PostFormActionBar, {
      mode,
      showsDraftButton,
      primaryLabel,
      pending,
      pendingIntent,
    }),
  );
}

describe("PostFormActionBar", () => {
  it("sticks below the shared topbar height", () => {
    const html = render("create");

    expect(html).toContain("top-topbar");
    expect(html).toContain("min-h-topbar");
  });

  it("links back to the posts list with the create label", () => {
    const html = render("create");

    expect(html).toContain('href="/dashboard/posts"');
    expect(html).toContain("مقاله‌ها");
    expect(html).toContain("نوشته‌ی جدید");
    expect(html).toContain('aria-current="page"');
  });

  it("shows the edit label in edit mode", () => {
    const html = render("edit");

    expect(html).toContain("ویرایش مقاله");
    expect(html).not.toContain("نوشته‌ی جدید");
  });

  it("renders the draft button before the primary button", () => {
    const html = render("create", true, "انتشار");
    const draftIndex = html.indexOf('value="draft"');
    const primaryIndex = html.indexOf('value="submit"');

    expect(draftIndex).toBeGreaterThan(-1);
    expect(primaryIndex).toBeGreaterThan(-1);
    expect(draftIndex).toBeLessThan(primaryIndex);
  });

  it("submits both buttons with the intent field", () => {
    const html = render("create", true, "انتشار");

    expect(html).toContain('name="intent"');
    expect(html).toContain('value="draft"');
    expect(html).toContain('value="submit"');
    expect(html).toContain('type="submit"');
  });

  it("hides the draft button and the cancel action when it is not allowed", () => {
    const html = render("edit", false, "ذخیره‌ی تغییرات");

    expect(html).not.toContain('value="draft"');
    expect(html).not.toContain("ذخیره‌ی پیش‌نویس");
    expect(html).not.toContain("انصراف");
    expect(html).toContain("ذخیره‌ی تغییرات");
  });

  it("disables the buttons while a request is pending", () => {
    const html = render("create", true, "انتشار", true, "draft");

    expect(html).toContain('disabled=""');
    expect(html).toContain('aria-busy="true"');
  });
});
