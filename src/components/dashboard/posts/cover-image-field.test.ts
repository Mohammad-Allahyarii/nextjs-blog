import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import CoverImageField from "@/src/components/dashboard/posts/cover-image-field";
import {
  IMAGE_ALLOWED_FORMATS,
  IMAGE_MAX_BYTES,
} from "@/src/lib/constants/image-upload.constants";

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
const HINT = `فرمت‌های مجاز: ${IMAGE_ALLOWED_FORMATS.map((format) =>
  format.toUpperCase(),
).join("، ")} | حداکثر حجم: ${IMAGE_MAX_BYTES / (1024 * 1024)} مگابایت`;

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

function fileInput(html: string): string {
  const match = /<input[^>]*type="file"[^>]*>/.exec(html);

  if (match === null) {
    throw new Error("expected the cover file input");
  }

  return match[0];
}

describe("CoverImageField", () => {
  it("submits an empty value and shows the cover drop zone without an image", () => {
    const html = render(null);

    expect(coverInput(html)).toContain('value=""');
    expect(html).toContain("تصویر را اینجا رها کن یا انتخاب کن");
    expect(html).toContain("aspect-video");
    expect(html).toContain("border-dashed");
    expect(html).toContain("peer-focus-visible:outline-2");
    expect(html).toContain(HINT);
    expect(html).not.toContain("حذف تصویر");
    expect(html).not.toContain("تغییر تصویر");
    expect(html).not.toContain("<img");
    expect(fileInput(html)).toContain('accept="image/jpeg,image/png');
    expect(fileInput(html)).toContain('aria-label="تصویر جلد"');
  });

  it("submits the raw url and shows the preview with both buttons", () => {
    const html = render(COVER_URL);

    expect(coverInput(html)).toContain(`value="${COVER_URL}"`);
    expect(html).toContain("<img");
    expect(html).toContain("aspect-video");
    expect(html).toContain("object-cover");
    expect(html).toContain("نسبت ۱۶:۹ | اندازه‌ی پیشنهادی ۱۶۰۰×۹۰۰ پیکسل");
    expect(html).toContain("تغییر تصویر");
    expect(html).toContain("حذف تصویر");
    expect(fileInput(html)).toContain('type="file"');
  });

  it("falls back to a neutral block for a foreign url", () => {
    const html = render("https://example.com/image.jpg");

    expect(html).toContain("پیش‌نمایش تصویر در دسترس نیست.");
    expect(html).toContain("aspect-video");
    expect(html).not.toContain("<img");
    expect(html).toContain("حذف تصویر");
    expect(html).toContain("تغییر تصویر");
  });

  it("shows the error text under the field", () => {
    const html = render(null, "تصویر شاخص معتبر نیست.");

    expect(html).toContain("تصویر شاخص معتبر نیست.");
    expect(fileInput(html)).toContain('aria-invalid="true"');
  });

  it("announces upload status to screen readers", () => {
    const html = render(null);

    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
  });
});
