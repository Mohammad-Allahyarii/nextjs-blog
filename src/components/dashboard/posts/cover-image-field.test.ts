import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import CoverImageField from "@/src/components/dashboard/posts/cover-image-field";

// The field imports the upload hook, which imports the server actions file; none
// of it is needed to check the markup.
vi.mock("@/src/app/dashboard/uploads/actions", () => ({
  createImageUploadSignatureAction: vi.fn(),
}));

vi.mock("@/src/components/ui/toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

const CLOUD_NAME = "demo";
const COVER_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/v1700000000/blog/user1/abc123.jpg`;

function render(defaultValue: string | null, error?: string): string {
  return renderToStaticMarkup(
    createElement(CoverImageField, {
      defaultValue,
      cloudName: CLOUD_NAME,
      error,
    }),
  );
}

function coverInput(html: string): string {
  const match = /<input[^>]*name="coverImage"[^>]*>/.exec(html);

  if (match === null) {
    throw new Error("expected the hidden cover input");
  }

  return match[0];
}

describe("CoverImageField", () => {
  it("submits an empty value and offers only the select button without an image", () => {
    const html = render(null);

    expect(coverInput(html)).toContain('value=""');
    expect(html).toContain("انتخاب تصویر");
    expect(html).not.toContain("حذف تصویر");
    expect(html).not.toContain("<img");
  });

  it("submits the raw url and offers both buttons with an image", () => {
    const html = render(COVER_URL);

    expect(coverInput(html)).toContain(`value="${COVER_URL}"`);
    expect(html).toContain("<img");
    expect(html).toContain("تغییر تصویر");
    expect(html).toContain("حذف تصویر");
  });

  it("shows the error text under the field", () => {
    expect(render(null, "تصویر شاخص معتبر نیست.")).toContain(
      "تصویر شاخص معتبر نیست.",
    );
  });
});
