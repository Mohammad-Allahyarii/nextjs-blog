import { createElement, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import PostHeroImage from "@/src/components/blog/post-hero-image";
import { buildCoverImageUrl } from "@/src/lib/utils/cloudinary.utils";

type HeroProps = ComponentProps<typeof PostHeroImage>;

const COVER =
  "https://res.cloudinary.com/demo/image/upload/v1700000000/blog/user1/abc123.jpg";

function render(props: HeroProps): string {
  return renderToStaticMarkup(createElement(PostHeroImage, props));
}

const EMPTY_CASES: [string, HeroProps][] = [
  ["a missing cover", { coverImage: null, cloudName: "demo", alt: "عنوان" }],
  [
    "another cloud",
    {
      coverImage: COVER.replace("/demo/", "/other/"),
      cloudName: "demo",
      alt: "عنوان",
    },
  ],
  [
    "an http URL",
    {
      coverImage: COVER.replace("https://", "http://"),
      cloudName: "demo",
      alt: "عنوان",
    },
  ],
  [
    "a missing cloud name",
    { coverImage: COVER, cloudName: undefined, alt: "عنوان" },
  ],
];

describe("PostHeroImage", () => {
  it("renders our own cover as an eager hero image", () => {
    const expected = buildCoverImageUrl(COVER, "demo", "hero");

    if (typeof expected !== "string") {
      throw new Error("the hero URL should be built for our own image");
    }

    const html = render({
      coverImage: COVER,
      cloudName: "demo",
      alt: "عنوان <b>مقاله</b>",
    });

    expect(html.match(/<img/g)).toHaveLength(1);
    expect(html).toContain(`src="${expected}"`);
    // HTML attribute names are case-insensitive; React 19 writes `referrerPolicy`.
    expect(html).toMatch(/referrerpolicy="no-referrer"/i);
    expect(html).toContain('loading="eager"');
    expect(html).toContain('decoding="async"');
    expect(html).toContain("aspect-video w-full rounded-card object-cover");
    expect(html).toContain("&lt;b&gt;");
    expect(html).not.toContain("<b>");
  });

  it.each(EMPTY_CASES)("renders nothing for %s", (_label, props) => {
    expect(render(props)).toBe("");
  });
});
