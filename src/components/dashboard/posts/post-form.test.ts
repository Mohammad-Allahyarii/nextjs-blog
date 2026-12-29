import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import PostForm from "@/src/components/dashboard/posts/post-form";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_EXCERPT_MAX_LENGTH } from "@/src/lib/constants/post-content.constants";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import type {
  PostEditorData,
  PostFormOptions,
} from "@/src/lib/types/post.types";

// None of the actions or navigation is needed to check the markup.
vi.mock("@/src/app/dashboard/posts/actions", () => ({
  createPostAction: vi.fn(),
  updatePostAction: vi.fn(),
  autosaveDraftAction: vi.fn(),
}));

vi.mock("@/src/app/dashboard/uploads/actions", () => ({
  createImageUploadSignatureAction: vi.fn(),
}));

vi.mock("@/src/components/ui/toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("@bprogress/next/app", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/posts/new",
}));

vi.mock("next/link", async () => {
  const { createElement: h } = await import("react");

  return {
    default: ({ href, children }: { href: string; children?: ReactNode }) =>
      h("a", { href }, children),
  };
});

const OPTIONS: PostFormOptions = {
  categories: [{ id: 3, name: "دسته‌ی نمونه" }],
  tags: [{ id: 7, name: "برچسب نمونه" }],
};

const BASE_POST: PostEditorData = {
  id: "42",
  title: "عنوان ذخیره‌شده",
  slug: "saved-slug",
  excerpt: "چکیده‌ی ذخیره‌شده",
  content: "متن ذخیره‌شده",
  coverImage: null,
  status: PostStatus.DRAFT,
  categoryId: 3,
  tags: ["برچسب نمونه"],
  publishedAt: null,
  updatedAt: new Date("2026-01-02T03:04:05.000Z"),
  rejectionReason: null,
};

function post(overrides: Partial<PostEditorData>): PostEditorData {
  return { ...BASE_POST, ...overrides };
}

function renderCreate(
  publishesImmediately: boolean,
  notices?: ReactNode,
): string {
  return renderToStaticMarkup(
    createElement(PostForm, {
      mode: "create",
      options: OPTIONS,
      cloudName: "demo",
      publishesImmediately,
      notices,
    }),
  );
}

function renderEdit(
  postData: PostEditorData,
  publishesImmediately = false,
): string {
  return renderToStaticMarkup(
    createElement(PostForm, {
      mode: "edit",
      post: postData,
      options: OPTIONS,
      cloudName: "demo",
      publishesImmediately,
    }),
  );
}

function slugField(html: string): string {
  const match = /<input[^>]*name="slug"[^>]*>/.exec(html);

  if (match === null) {
    throw new Error("expected the slug field");
  }

  return match[0];
}

describe("PostForm create mode", () => {
  it("renders every field, no hidden id and the category placeholder", () => {
    const html = renderCreate(true);

    for (const name of [
      "title",
      "slug",
      "excerpt",
      "categoryId",
      "content",
      "coverImage",
    ]) {
      expect(html).toContain(`name="${name}"`);
    }

    expect(html).not.toContain('name="id"');
    expect(html).toContain("بدون دسته‌بندی");
  });

  it("labels the primary button from publishesImmediately", () => {
    expect(renderCreate(true)).toContain("انتشار");
    expect(renderCreate(false)).toContain("ارسال برای بررسی");
  });

  it("shows the draft button and the automatic slug hint", () => {
    const html = renderCreate(true);

    expect(html).toContain("ذخیره‌ی پیش‌نویس");
    expect(html).toContain(
      "فقط حروف لاتین کوچک، عدد و خط تیره. اگر خالی بماند به‌طور خودکار ساخته می‌شود.",
    );
    // The class list also contains `disabled:` variants, so the attribute is checked exactly.
    expect(slugField(html)).not.toContain(' disabled=""');
  });

  it("renders the breadcrumb and the current page label", () => {
    const html = renderCreate(true);

    expect(html).toContain('href="/dashboard/posts"');
    expect(html).toContain("مقاله‌ها");
    expect(html).toContain("نوشته‌ی جدید");
    expect(html).toContain('aria-current="page"');
  });

  it("drops the cancel button and puts the draft button before the primary one", () => {
    const html = renderCreate(true);
    const draftIndex = html.indexOf('value="draft"');
    const primaryIndex = html.indexOf('value="submit"');

    expect(draftIndex).toBeGreaterThan(-1);
    expect(primaryIndex).toBeGreaterThan(-1);
    expect(draftIndex).toBeLessThan(primaryIndex);
    // The editor's link dialog also has a cancel button, so only this link is checked.
    expect(html).not.toContain(">انصراف</a>");
  });

  it("never renders a form action, so typing survives a server error", () => {
    expect(renderCreate(true)).not.toMatch(/<form[^>]*\saction=/);
  });

  it("shows the draft status as read-only text, not a form field", () => {
    const html = renderCreate(true);

    expect(html).toContain("وضعیت سند");
    expect(html).toContain("پیش‌نویس جدید");
    expect(html).not.toContain('name="status"');
  });

  it("renders the non editable slug prefix", () => {
    expect(renderCreate(true)).toContain("/blog/");
  });

  it("counts the excerpt against the maximum in Persian digits", () => {
    expect(renderCreate(true)).toContain(
      toPersianDigits(`0 / ${POST_EXCERPT_MAX_LENGTH}`),
    );
  });

  it("caps the excerpt field at the maximum", () => {
    expect(renderCreate(true)).toContain(
      `maxLength="${POST_EXCERPT_MAX_LENGTH}"`,
    );
  });

  it("renders passed notices above the writing canvas", () => {
    const html = renderCreate(true, createElement("p", null, "متن اعلان"));

    expect(html).toContain("متن اعلان");
    expect(html.indexOf("متن اعلان")).toBeLessThan(
      html.indexOf('name="title"'),
    );
  });
});

describe("PostForm edit mode", () => {
  it("prefills a published post and offers only the publish changes action", () => {
    const html = renderEdit(
      post({
        status: PostStatus.PUBLISHED,
        publishedAt: new Date("2026-01-01T00:00:00.000Z"),
      }),
    );

    expect(html).toContain('name="id"');
    expect(html).toContain('value="42"');
    expect(html).toContain('value="عنوان ذخیره‌شده"');
    expect(html).toContain('value="saved-slug"');
    expect(html).toContain(">انتشار تغییرات</button>");
    expect(html).not.toContain("ذخیره‌ی تغییرات");
    expect(html).not.toContain("ذخیره‌ی پیش‌نویس");
  });

  it("shows the review notice and confirmation labels when a published post needs approval", () => {
    const html = renderEdit(
      post({
        status: PostStatus.PUBLISHED,
        publishedAt: new Date("2026-01-01T00:00:00.000Z"),
      }),
      false,
    );

    expect(html).toContain(
      "با انتشار تغییرات، این نوشته تا زمان تأیید دوباره از سایت برداشته می‌شود.",
    );
    expect(html).toContain(">ارسال برای تأیید</button>");
    expect(html).toContain(">انصراف</button>");
  });

  it("publishes a published post directly without a notice or dialog when exempt", () => {
    const html = renderEdit(
      post({
        status: PostStatus.PUBLISHED,
        publishedAt: new Date("2026-01-01T00:00:00.000Z"),
      }),
      true,
    );

    expect(html).not.toContain(
      "با انتشار تغییرات، این نوشته تا زمان تأیید دوباره از سایت برداشته می‌شود.",
    );
    expect(html).not.toContain("ارسال برای تأیید");
    expect(html).toContain(">انتشار تغییرات</button>");
  });

  it("shows the status badge label", () => {
    expect(
      renderEdit(
        post({
          status: PostStatus.PUBLISHED,
          publishedAt: new Date("2026-01-01T00:00:00.000Z"),
        }),
      ),
    ).toContain("منتشرشده");
  });

  it("shows the read-only badge instead of an editable status field", () => {
    const html = renderEdit(post({ status: PostStatus.DRAFT }));

    expect(html).toContain(POST_STATUS_LABELS[PostStatus.DRAFT]);
    expect(html).not.toContain('name="status"');
  });

  it("renders the breadcrumb current label and the edit hint", () => {
    const html = renderEdit(post({ status: PostStatus.DRAFT }));

    expect(html).toContain("ویرایش مقاله");
    expect(html).toContain("اگر خالی بماند، آدرس تغییر نمی‌کند.");
  });

  it("submits the selected tags through hidden tagNames inputs", () => {
    const html = renderEdit(post({ status: PostStatus.DRAFT }));

    expect(html).toContain('name="tagNames"');
    expect(html).toContain('value="برچسب نمونه"');
    expect(html).toContain("حذف برچسب برچسب نمونه");
  });

  it("counts the prefilled excerpt against the maximum", () => {
    const html = renderEdit(post({ status: PostStatus.DRAFT }));

    expect(html).toContain(
      toPersianDigits(
        `${BASE_POST.excerpt.length} / ${POST_EXCERPT_MAX_LENGTH}`,
      ),
    );
  });

  it("shows a danger message for a stored excerpt over the limit", () => {
    const longExcerpt = "a".repeat(POST_EXCERPT_MAX_LENGTH + 3);
    const html = renderEdit(
      post({ status: PostStatus.DRAFT, excerpt: longExcerpt }),
    );

    expect(html).toContain(
      toPersianDigits(`${longExcerpt.length} / ${POST_EXCERPT_MAX_LENGTH}`),
    );
    expect(html).toContain("text-danger");
    expect(html).toContain("۳ نویسه بیشتر از سقف");
    expect(html).toContain("کوتاه کنید یا خالی بگذارید");
  });

  it("shows the draft button for draft and rejected posts", () => {
    expect(renderEdit(post({ status: PostStatus.DRAFT }))).toContain(
      "ذخیره‌ی پیش‌نویس",
    );
    expect(
      renderEdit(post({ status: PostStatus.REJECTED, rejectionReason: "دلیل" })),
    ).toContain("ذخیره‌ی پیش‌نویس");
  });

  it("hides the draft button for a pending post", () => {
    expect(renderEdit(post({ status: PostStatus.PENDING }))).not.toContain(
      "ذخیره‌ی پیش‌نویس",
    );
  });

  it("locks the slug of a published post", () => {
    const locked = renderEdit(
      post({
        status: PostStatus.PUBLISHED,
        publishedAt: new Date("2026-01-01T00:00:00.000Z"),
      }),
    );

    expect(slugField(locked)).toContain(' disabled=""');
    expect(locked).toContain("آدرس مقاله‌ی منتشرشده قابل تغییر نیست.");
  });

  it("keeps the slug editable and explains the empty value before publishing", () => {
    const unlocked = renderEdit(post({ status: PostStatus.DRAFT }));

    expect(slugField(unlocked)).not.toContain(' disabled=""');
    expect(unlocked).toContain("اگر خالی بماند، آدرس تغییر نمی‌کند.");
  });

  it("labels the primary button for a pending post as saving changes", () => {
    expect(renderEdit(post({ status: PostStatus.PENDING }))).toContain(
      "ذخیره‌ی تغییرات",
    );
  });
});
