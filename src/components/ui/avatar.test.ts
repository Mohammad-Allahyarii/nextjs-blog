import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Avatar, { isAvatarImageUsable } from "@/src/components/ui/avatar";

const IMAGE = "https://lh3.googleusercontent.com/a/photo";

const render = (props: {
  name: string;
  src?: string | null;
  size?: "sm" | "md" | "lg";
}): string => renderToStaticMarkup(createElement(Avatar, props));

describe("Avatar", () => {
  it("asks for the picture without a referrer", () => {
    const html = render({ name: "Ali Rezaei", src: IMAGE });

    expect(html).toContain(`src="${IMAGE}"`);
    // React 19 keeps the camel case in the markup; HTML attribute names are
    // case-insensitive, so the browser still applies it.
    expect(html).toMatch(/referrerPolicy="no-referrer"/i);
    expect(html).toContain('alt="Ali Rezaei"');
  });

  it("shows the initials when there is no image at all", () => {
    for (const src of [null, undefined, ""]) {
      const html = render({ name: "Ali Rezaei", src });

      expect(html).not.toContain("<img");
      expect(html).toContain("AR");
    }
  });
});

describe("isAvatarImageUsable", () => {
  it("uses a URL that has not failed", () => {
    expect(isAvatarImageUsable(IMAGE, null)).toBe(true);
  });

  it("rejects an empty or missing URL", () => {
    expect(isAvatarImageUsable(null, null)).toBe(false);
    expect(isAvatarImageUsable(undefined, null)).toBe(false);
    expect(isAvatarImageUsable("", null)).toBe(false);
  });

  it("rejects the URL that failed, but accepts a new one", () => {
    expect(isAvatarImageUsable(IMAGE, IMAGE)).toBe(false);
    expect(isAvatarImageUsable(`${IMAGE}?v=2`, IMAGE)).toBe(true);
  });
});
