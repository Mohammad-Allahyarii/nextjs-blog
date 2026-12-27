import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { POST_EDITOR_CONTENT_CLASSES } from "@/src/components/common/post-content";
import MarkdownEditor from "@/src/components/dashboard/posts/markdown-editor";
import { POST_CONTENT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";

// The editor imports the upload hook, which imports the server actions file; none
// of it is needed to check the markup.
vi.mock("@/src/app/dashboard/uploads/actions", () => ({
  createImageUploadSignatureAction: vi.fn(),
}));

vi.mock("@/src/components/ui/toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

const TOOLBAR_LABELS = [
  "عنوان بزرگ",
  "عنوان کوچک",
  "پررنگ",
  "پیوند",
  "فهرست",
  "فهرست شماره‌دار",
  "نقل‌قول",
  "کد",
  "تصویر",
];

function render(defaultValue: string, error?: string): string {
  return renderToStaticMarkup(
    createElement(MarkdownEditor, {
      name: "content",
      defaultValue,
      cloudName: "demo",
      error,
    }),
  );
}

describe("MarkdownEditor", () => {
  it("renders the hidden field with the name and the markdown value", () => {
    const html = render("سلام");

    expect(html).toContain('type="hidden"');
    expect(html).toContain('name="content"');
    expect(html).toContain('value="سلام"');
  });

  it("renders the visible label and the counter of an empty value", () => {
    const html = render("");

    expect(html).toContain("متن مقاله");
    expect(html).toContain(`0 / ${POST_CONTENT_MAX_LENGTH}`);
  });

  it("counts the characters of the default value", () => {
    expect(render("سلام")).toContain(`4 / ${POST_CONTENT_MAX_LENGTH}`);
  });

  it("renders the toolbar with every decided item", () => {
    const html = render("");

    expect(html).toContain('role="toolbar"');
    expect(html).toContain('aria-label="ابزار قالب‌بندی"');

    for (const label of TOOLBAR_LABELS) {
      expect(html).toContain(`aria-label="${label}"`);
    }
  });

  it("makes the toolbar sticky with an opaque surface and a low layer", () => {
    const html = render("");

    expect(html).toContain("editor-toolbar-sticky");
    expect(html).toContain("sticky");
    expect(html).toContain("z-10");
    expect(html).toContain("no-scrollbar");
    expect(html).toContain("overflow-x-auto");
    expect(html).toContain("border-b border-border bg-surface");
    expect(html).toContain("size-control-xs");
    expect(html).toContain("max-lg:size-control-touch");
  });

  it("keeps editor content clear of the sticky bars with a scroll margin", () => {
    expect(POST_EDITOR_CONTENT_CLASSES).toContain("scroll-mt-editor");
    expect(POST_EDITOR_CONTENT_CLASSES).toContain("[&_*]:scroll-mt-editor");
  });

  it("renders the toolbar items as pressed toggles and disables them while loading", () => {
    const html = render("");

    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain("disabled");
  });

  it("shows the error text", () => {
    expect(render("", "متن مقاله الزامی است.")).toContain(
      "متن مقاله الزامی است.",
    );
  });

  it("no longer renders a textarea", () => {
    expect(render("")).not.toContain("<textarea");
  });
});
