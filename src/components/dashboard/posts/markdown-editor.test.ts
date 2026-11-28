import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import MarkdownEditor from "@/src/components/dashboard/posts/markdown-editor";
import { MARKDOWN_TOOLBAR_ACTIONS } from "@/src/lib/constants/markdown-toolbar.constants";
import { POST_CONTENT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";

// The editor imports the upload hook, which imports the server actions file; none
// of it is needed to check the markup.
vi.mock("@/src/app/dashboard/uploads/actions", () => ({
  createImageUploadSignatureAction: vi.fn(),
}));

vi.mock("@/src/components/ui/toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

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
  it("renders the textarea, both tabs, the toolbar and the counter", () => {
    const html = render("");

    expect(html).toContain('name="content"');
    expect(html).toContain("نوشتن");
    expect(html).toContain("پیش‌نمایش");
    expect(html).toContain('role="tablist"');

    for (const action of MARKDOWN_TOOLBAR_ACTIONS) {
      expect(html).toContain(action.label);
    }

    expect(html).toContain(`0 / ${POST_CONTENT_MAX_LENGTH}`);
  });

  it("counts the characters of the default value", () => {
    expect(render("سلام")).toContain(`4 / ${POST_CONTENT_MAX_LENGTH}`);
  });

  it("shows the error text", () => {
    expect(render("", "متن مقاله الزامی است.")).toContain(
      "متن مقاله الزامی است.",
    );
  });
});
