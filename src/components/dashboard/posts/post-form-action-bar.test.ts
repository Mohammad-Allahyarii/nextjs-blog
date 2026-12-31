import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import PostFormActionBar from "@/src/components/dashboard/posts/post-form-action-bar";
import type { PostSaveIntent } from "@/src/lib/post-status";
import type { PostAutosaveIndicator } from "@/src/lib/types/post.types";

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
  autosaveIndicator: PostAutosaveIndicator | null = null,
): string {
  return renderToStaticMarkup(
    createElement(PostFormActionBar, {
      mode,
      showsDraftButton,
      primaryLabel,
      pending,
      pendingIntent,
      autosaveIndicator,
    }),
  );
}

describe("PostFormActionBar", () => {
  it("scrolls with the page instead of sticking under the topbar", () => {
    const html = render("create");

    expect(html).not.toContain("sticky");
    expect(html).not.toContain("top-topbar");
    expect(html).not.toContain("pt-action-bar-gap");
    expect(html).not.toContain("z-20");
    expect(html).not.toContain("bg-background");
  });

  it("uses the card chrome without bleeding outside the page container", () => {
    const html = render("create");

    expect(html).toContain("rounded-card");
    expect(html).toContain("border border-border");
    expect(html).not.toContain("-mx-gutter");
    expect(html).not.toContain("px-gutter");
  });

  it("keeps the breadcrumb truncatable and lets the actions wrap cleanly", () => {
    const html = render("create");

    expect(html).toContain("min-w-0 max-w-full");
    expect(html).toContain("min-w-0 flex-1 truncate");
    expect(html).toContain("ms-auto flex min-w-0 flex-wrap items-center justify-end");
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

  it("keeps the primary action last so it stays leftmost in RTL", () => {
    const html = render("create", true, "انتشار");
    const draftIndex = html.indexOf('value="draft"');
    const settingsIndex = html.indexOf('href="#post-settings"');
    const primaryIndex = html.indexOf('value="submit"');

    expect(settingsIndex).toBeGreaterThan(-1);
    expect(draftIndex).toBeLessThan(settingsIndex);
    expect(settingsIndex).toBeLessThan(primaryIndex);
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

  it("renders nothing for autosave on a non-eligible post", () => {
    const html = render("edit", false, "ذخیره‌ی تغییرات");

    expect(html).not.toContain('aria-live="polite"');
    expect(html).not.toContain("ذخیره‌ی خودکار");
    expect(html).not.toContain("در حال ذخیره");
  });

  it("renders a polite live region with no text before the first attempt", () => {
    const html = render("create", true, "انتشار", false, null, {
      state: "idle",
    });

    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("min-h-5");
    expect(html).not.toContain("ذخیره‌ی خودکار");
    expect(html).not.toContain("در حال ذخیره");
    expect(html).not.toContain("ذخیره نشد");
  });

  it("shows the saving label", () => {
    const html = render("create", true, "انتشار", false, null, {
      state: "saving",
    });

    expect(html).toContain("در حال ذخیره…");
  });

  it("shows the saved time in Tehran with Persian digits", () => {
    const html = render("create", true, "انتشار", false, null, {
      state: "saved",
      savedAt: "2026-12-04T10:00:00.000Z",
    });

    expect(html).toContain("ذخیره‌ی خودکار در ۱۳:۳۰");
  });

  it("shows the failure label and asks to reload on conflict", () => {
    expect(
      render("create", true, "انتشار", false, null, { state: "error" }),
    ).toContain("ذخیره نشد");

    const conflict = render("create", true, "انتشار", false, null, {
      state: "conflict",
    });

    expect(conflict).toContain("ذخیره نشد");
    expect(conflict).toContain("بارگذاری کنید");
    expect(conflict).toContain("text-danger");
  });
});
