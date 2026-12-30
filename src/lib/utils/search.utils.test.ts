import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getSearchHref,
  isSearchableQuery,
  isSearchShortcut,
  openSiteSearch,
  subscribeSiteSearchOpen,
} from "@/src/lib/utils/search.utils";

describe("getSearchHref", () => {
  it("builds the search address", () => {
    expect(getSearchHref("react")).toBe("/search?q=react");
  });

  it("encodes Persian words and symbols", () => {
    expect(getSearchHref("ری‌اکت")).toBe(
      "/search?q=%D8%B1%DB%8C%E2%80%8C%D8%A7%DA%A9%D8%AA",
    );
    expect(getSearchHref("c#")).toBe("/search?q=c%23");
  });

  it("trims the words before they reach the address", () => {
    expect(getSearchHref("  react  ")).toBe("/search?q=react");
  });

  it("keeps page 1 clean and adds the page number from page 2", () => {
    expect(getSearchHref("react", 1)).toBe("/search?q=react");
    expect(getSearchHref("react", 2)).toBe("/search?q=react&page=2");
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

describe("site search open event", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("notifies subscribers and stops after cleanup", () => {
    vi.stubGlobal("window", new EventTarget());
    let calls = 0;
    const unsubscribe = subscribeSiteSearchOpen(() => {
      calls += 1;
    });

    openSiteSearch();
    expect(calls).toBe(1);

    unsubscribe();
    openSiteSearch();
    expect(calls).toBe(1);
  });

  it("does nothing without a window", () => {
    expect(() => openSiteSearch()).not.toThrow();
    const unsubscribe = subscribeSiteSearchOpen(() => {});
    expect(() => unsubscribe()).not.toThrow();
  });
});
