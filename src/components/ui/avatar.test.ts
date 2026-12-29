import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Avatar, {
  getAvatarInitial,
  isAvatarImageUsable,
} from "@/src/components/ui/avatar";

const IMAGE = "https://lh3.googleusercontent.com/a/photo";

const render = (props: {
  name: string;
  src?: string | null;
  size?: "sm" | "md" | "lg";
}): string => renderToStaticMarkup(createElement(Avatar, props));

describe("Avatar", () => {
  it("asks for the picture without a referrer and with intrinsic dimensions", () => {
    const html = render({ name: "Ali Rezaei", src: IMAGE });

    expect(html).toContain(`src="${IMAGE}"`);
    // React 19 keeps the camel case in the markup; HTML attribute names are
    // case-insensitive, so the browser still applies it.
    expect(html).toMatch(/referrerPolicy="no-referrer"/i);
    expect(html).toContain('alt="Ali Rezaei"');
    expect(html).toContain('width="40"');
    expect(html).toContain('height="40"');
    // Eager loading keeps a hidden responsive layout from reporting a lazy
    // image as failed before it ever starts loading.
    expect(html).not.toContain('loading="lazy"');
  });

  it("shows the first letter when there is no image at all", () => {
    for (const src of [null, undefined, ""]) {
      const html = render({ name: "Ali Rezaei", src });

      expect(html).not.toContain("<img");
      expect(html).toContain(">A<");
      expect(html).not.toContain(">AR<");
    }
  });

  it("shows the first letter of a Persian name", () => {
    expect(render({ name: "سارا احمدی", src: null })).toContain(">س<");
  });
});

describe("getAvatarInitial", () => {
  it("returns one letter for a full name", () => {
    expect(getAvatarInitial("Ali Rezaei")).toBe("A");
  });

  it("ignores surrounding whitespace", () => {
    expect(getAvatarInitial("  سارا احمدی  ")).toBe("س");
  });

  it("keeps a multi-byte first character whole", () => {
    expect(getAvatarInitial("😀 hello")).toBe("😀");
  });

  it("returns an empty string for a blank name", () => {
    expect(getAvatarInitial("   ")).toBe("");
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
