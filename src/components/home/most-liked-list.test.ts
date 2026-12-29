import { createElement, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import MostLikedList, {
  MOST_LIKED_LIMIT,
  MOST_LIKED_MIN_POSTS,
} from "@/src/components/home/most-liked-list";
import type { PublicMostLikedPost } from "@/src/lib/types/public-post.types";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";

// The router context is not available in the node test environment, so the link
// is replaced by the anchor it renders.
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

const CLOUD_NAME = "demo";
const COVER =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg";

type ListProps = ComponentProps<typeof MostLikedList>;

function post(index: number): PublicMostLikedPost {
  return {
    id: index,
    title: `مقاله‌ی محبوب ${index}`,
    slug: `liked-${index}`,
    coverImage: COVER,
    authorName: "سارا احمدی",
    authorImage: null,
    categoryName: "React",
    likeCount: index * 4,
  };
}

function posts(count: number): PublicMostLikedPost[] {
  return Array.from({ length: count }, (_, i) => post(i + 1));
}

function render(props: Partial<ListProps> = {}): string {
  return renderToStaticMarkup(
    createElement(MostLikedList, {
      posts: posts(4),
      cloudName: CLOUD_NAME,
      ...props,
    }),
  );
}

describe("MostLikedList", () => {
  it("renders nothing below the minimum number of liked posts", () => {
    for (let count = 0; count < MOST_LIKED_MIN_POSTS; count += 1) {
      expect(render({ posts: posts(count) })).toBe("");
    }
  });

  it("renders the section with three liked posts", () => {
    const html = render({ posts: posts(3) });

    expect(html).not.toBe("");
    expect(html).toContain("محبوب‌ترین‌ها");
    expect(html).toContain("<ol");
    expect(html.match(/<li/g)).toHaveLength(3);
  });

  it("shows no more than the row limit", () => {
    const html = render({ posts: posts(MOST_LIKED_LIMIT + 2) });

    expect(html.match(/<li/g)).toHaveLength(MOST_LIKED_LIMIT);
    expect(html).not.toContain("liked-7");
  });

  it("numbers the rows in Persian digits and links every title", () => {
    const html = render({ posts: posts(3) });

    expect(html).toContain(">۱<");
    expect(html).toContain(">۲<");
    expect(html).toContain(">۳<");
    expect(html).toContain('href="/blog/liked-1"');
  });

  it("shows the author and category, and the Persian like count with a label", () => {
    const html = render({ posts: [post(3), post(2), post(1)] });

    expect(html).toContain("سارا احمدی · React");
    expect(html).toContain('aria-label="۱۲ پسند"');
    expect(html).toContain(">۱۲<");
    expect(html).toContain("text-primary");
  });

  it("renders the cover through the card delivery URL as a lazy image", () => {
    const expected = buildCoverImageUrl(COVER, CLOUD_NAME, "card");

    if (typeof expected !== "string") {
      throw new Error("the cover URL should be built for our own image");
    }

    const html = render();

    expect(html).toContain(`src="${expected}"`);
    expect(html).toContain('alt=""');
    expect(html).toContain('loading="lazy"');
  });

  it("falls back to the notebook cover when there is no usable cover", () => {
    const html = render({
      posts: [
        { ...post(1), coverImage: null },
        { ...post(2), coverImage: null },
        { ...post(3), coverImage: null },
      ],
    });

    expect(html).not.toContain("<img");
    expect(html).toContain("bg-surface-notebook");
    expect(html).toContain(">م<");
  });
});
