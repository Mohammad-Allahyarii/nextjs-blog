import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import StaffPostDetail from "@/src/components/dashboard/posts/review/staff-post-detail";
import { PostStatus } from "@/src/generated/prisma/enums";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";
import type { StaffPostDetail as StaffPostDetailData } from "@/src/lib/types/post-review.types";

const CREATED_AT = new Date("2026-01-01T00:00:00.000Z");
const UPDATED_AT = new Date("2026-02-03T04:05:06.000Z");

function post(
  overrides: Partial<StaffPostDetailData> = {},
): StaffPostDetailData {
  return {
    id: 12,
    title: "عنوان مقاله",
    slug: "my-post",
    excerpt: "خلاصه‌ی مقاله",
    content: "## بخش نخست\n\nمتن مقاله",
    coverImage: null,
    status: PostStatus.PENDING,
    rejectionReason: null,
    publishedAt: null,
    reviewedAt: null,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT,
    authorId: "user_author",
    authorName: "سارا احمدی",
    authorImage: null,
    reviewerName: null,
    categoryName: "برنامه‌نویسی",
    tags: [
      { id: 2, name: "react" },
      { id: 5, name: "next" },
    ],
    ...overrides,
  };
}

type RenderProps = {
  post?: StaffPostDetailData;
  isOwnPost?: boolean;
};

function render({ post: data = post(), isOwnPost = false }: RenderProps = {}) {
  return renderToStaticMarkup(
    createElement(StaffPostDetail, {
      post: data,
      cloudName: "demo",
      isOwnPost,
    }),
  );
}

describe("StaffPostDetail", () => {
  it("shows the author, the status label, the category and the tags", () => {
    const html = render();

    expect(html).toContain("سارا احمدی");
    expect(html).not.toContain("<img");
    expect(html).toContain(POST_STATUS_LABELS.PENDING);
    expect(html).toContain("برنامه‌نویسی");
    expect(html).toContain("react");
    expect(html).toContain("next");
  });

  it("renders the author image through the shared avatar", () => {
    const image = "https://lh3.googleusercontent.com/a/photo";
    const html = render({ post: post({ authorImage: image }) });

    expect(html).toContain(`src="${image}"`);
    expect(html).toMatch(/referrerPolicy="no-referrer"/i);
  });

  it("falls back for a missing category and missing tags", () => {
    const html = render({
      post: post({ categoryName: null, tags: [] }),
    });

    expect(html).toContain("بدون دسته‌بندی");
    expect(html).toContain("ندارد");
  });

  it("says a null publish date is unpublished", () => {
    const html = render();

    expect(html).toContain("منتشر نشده");
  });

  it("shows the reviewer only when the name and the date both exist", () => {
    const withReviewer = render({
      post: post({ reviewerName: "رضا کریمی", reviewedAt: UPDATED_AT }),
    });
    const withoutDate = render({
      post: post({ reviewerName: "رضا کریمی", reviewedAt: null }),
    });
    const withoutName = render({
      post: post({ reviewerName: null, reviewedAt: UPDATED_AT }),
    });

    expect(withReviewer).toContain("بررسی‌شده توسط");
    expect(withReviewer).toContain("رضا کریمی");
    expect(withoutDate).not.toContain("بررسی‌شده توسط");
    expect(withoutName).not.toContain("بررسی‌شده توسط");
  });

  it("shows an escaped rejection reason for a rejected post", () => {
    const html = render({
      post: post({
        status: PostStatus.REJECTED,
        rejectionReason: "<script>alert(1)</script>",
      }),
    });

    expect(html).toContain("دلیل رد");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script");
  });

  it("hides the rejection reason from a post that has none", () => {
    const html = render({ post: post({ status: PostStatus.REJECTED }) });

    expect(html).not.toContain("دلیل رد");
  });

  it("shows the own-post notice only for the author's own post", () => {
    const own = render({ isOwnPost: true });
    const other = render({ isOwnPost: false });

    expect(own).toContain("مقاله‌ی شما");
    expect(own).toContain("این مقاله‌ی شماست و نمی‌توانید آن را بررسی کنید.");
    expect(other).not.toContain("مقاله‌ی شما");
  });

  it("renders the excerpt and the content through the shared components", () => {
    const html = render();

    expect(html).toContain("خلاصه‌ی مقاله");
    expect(html).toContain("بخش نخست");
    expect(html).toContain("متن مقاله");
    expect(html).toContain("<h3");
  });

  it("keeps html from the content out of the output", () => {
    const html = render({
      post: post({
        title: "<script>alert(1)</script>",
        excerpt: "<script>alert(1)</script>",
        content: "<script>alert(1)</script>\n\n## بخش نخست",
      }),
    });

    expect(html).not.toContain("<script");
    expect(html).toContain("&lt;script&gt;");
  });
});
