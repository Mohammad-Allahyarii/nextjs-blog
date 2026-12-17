import { describe, expect, it, vi } from "vitest";

import {
  getBlogSearchHref,
  isSearchableQuery,
  isSearchShortcut,
  openSiteSearch,
  subscribeSiteSearchOpen,
} from "@/src/lib/utils/search.utils";

describe("getBlogSearchHref", () => {
  it("builds the blog search address", () => {
    expect(getBlogSearchHref("react")).toBe("/blog?q=react");
  });

  it("encodes Persian words and symbols", () => {
    expect(getBlogSearchHref("ری‌اکت")).toBe(
      "/blog?q=%D8%B1%DB%8C%E2%80%8C%D8%A7%DA%A9%D8%AA",
    );
    expect(getBlogSearchHref("c#")).toBe("/blog?q=c%23");
  });

  it("trims the words before they reach the address", () => {
    expect(getBlogSearchHref("  react  ")).toBe("/blog?q=react");
  });
});

describe("isSearchableQuery", () => {
  it("needs two letters", () => {
    expect(isSearchableQuery("a")).toBe(false);
    expect(isSearchableQuery("  a  ")).toBe(false);
    expect(isSearchableQuery("")).toBe(false);
  });

  it("accepts two letters and more", () => {
    expect(isSearchableQuery("ab")).toBe(true);
    expect(isSearchableQuery("  ری‌اکت  ")).toBe(true);
  });
});

describe("isSearchShortcut", () => {
  it("opens with Ctrl+K and Cmd+K", () => {
    expect(
      isSearchShortcut({ code: "KeyK", ctrlKey: true, metaKey: false }),
    ).toBe(true);
    expect(
      isSearchShortcut({ code: "KeyK", ctrlKey: false, metaKey: true }),
    ).toBe(true);
  });

  it("ignores K without a modifier and the other keys", () => {
    expect(
      isSearchShortcut({ code: "KeyK", ctrlKey: false, metaKey: false }),
    ).toBe(false);
    expect(
      isSearchShortcut({ code: "KeyJ", ctrlKey: true, metaKey: false }),
    ).toBe(false);
  });
});

describe("site search event", () => {
  it("notifies a subscriber of an open request and stops after it leaves", () => {
    vi.stubGlobal("window", new EventTarget());
    const handler = vi.fn();
    const unsubscribe = subscribeSiteSearchOpen(handler);

    openSiteSearch();
    expect(handler).toHaveBeenCalledTimes(1);

    unsubscribe();
    openSiteSearch();
    expect(handler).toHaveBeenCalledTimes(1);

    vi.unstubAllGlobals();
  });
});
