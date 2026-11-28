import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import PostCoverThumb from "@/src/components/dashboard/posts/post-cover-thumb";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";

const CLOUD_NAME = "demo";
const COVER_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/v1700000000/blog/user1/abc123.jpg`;

function render(
  coverImage: string | null,
  cloudName: string | undefined,
): string {
  return renderToStaticMarkup(
    createElement(PostCoverThumb, { coverImage, cloudName }),
  );
}

describe("PostCoverThumb", () => {
  it("renders the optimized card url of our own image", () => {
    const expected = buildCoverImageUrl(COVER_URL, CLOUD_NAME, "card");

    if (expected === null) throw new Error("expected an optimized cover url");

    const html = render(COVER_URL, CLOUD_NAME);

    expect(html.match(/<img/g)?.length).toBe(1);
    expect(html).toContain(`src="${expected}"`);
    expect(html).toContain('loading="lazy"');
    // React 19 serializes the camelCase prop name as-is in server markup.
    expect(html).toContain('referrerPolicy="no-referrer"');
  });

  it("renders the placeholder for an unusable image", () => {
    const withoutImage = [
      render(null, CLOUD_NAME),
      render(
        "https://res.cloudinary.com/other/image/upload/v1700000000/blog/user1/abc123.jpg",
        CLOUD_NAME,
      ),
      render(
        `http://res.cloudinary.com/${CLOUD_NAME}/image/upload/v1700000000/blog/user1/abc123.jpg`,
        CLOUD_NAME,
      ),
      render(COVER_URL, undefined),
    ];

    for (const html of withoutImage) {
      expect(html).not.toContain("<img");
      expect(html).toContain('aria-hidden="true"');
    }
  });
});
