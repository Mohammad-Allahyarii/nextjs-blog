import { describe, expect, it } from "vitest";

import {
  buildAuthLoginPath,
  buildOnboardingPath,
  getSafeAuthCallbackPath,
  getSafeCallbackPath,
} from "@/src/lib/utils/callback-path.utils";

describe("getSafeCallbackPath", () => {
  it("keeps a plain same-origin path", () => {
    expect(getSafeCallbackPath("/")).toBe("/");
    expect(getSafeCallbackPath("/dashboard")).toBe("/dashboard");
    expect(getSafeCallbackPath("/blog/a-post")).toBe("/blog/a-post");
  });

  it("keeps a path with a query and a hash", () => {
    expect(getSafeCallbackPath("/blog/a-post?page=2#comments")).toBe(
      "/blog/a-post?page=2#comments",
    );
  });

  it("keeps a path with Persian characters", () => {
    expect(getSafeCallbackPath("/مقالات/نخست")).toBe("/مقالات/نخست");
  });

  it("rejects a value that is not a string", () => {
    expect(getSafeCallbackPath(undefined)).toBeNull();
    expect(getSafeCallbackPath(null)).toBeNull();
    expect(getSafeCallbackPath(42)).toBeNull();
    expect(getSafeCallbackPath({ path: "/dashboard" })).toBeNull();
    expect(getSafeCallbackPath(["/dashboard"])).toBeNull();
  });

  it("rejects an empty value and a path without a leading slash", () => {
    expect(getSafeCallbackPath("")).toBeNull();
    expect(getSafeCallbackPath("dashboard")).toBeNull();
    expect(getSafeCallbackPath("?page=2")).toBeNull();
  });

  it("rejects a network path that starts with two slashes", () => {
    expect(getSafeCallbackPath("//evil.example")).toBeNull();
    expect(getSafeCallbackPath("///evil.example")).toBeNull();
  });

  it("rejects a backslash, which some browsers read as a slash", () => {
    expect(getSafeCallbackPath("/\\evil.example")).toBeNull();
    expect(getSafeCallbackPath("/blog\\post")).toBeNull();
    expect(getSafeCallbackPath("\\\\evil.example")).toBeNull();
  });

  it("rejects a value that carries a scheme", () => {
    expect(getSafeCallbackPath("https://evil.example")).toBeNull();
    expect(getSafeCallbackPath("http://evil.example")).toBeNull();
    expect(getSafeCallbackPath("javascript:alert(1)")).toBeNull();
    expect(getSafeCallbackPath("data:text/html,hi")).toBeNull();
  });

  it("rejects a control character, including a line break", () => {
    expect(getSafeCallbackPath("/blog\u0000post")).toBeNull();
    expect(getSafeCallbackPath("/blog\npost")).toBeNull();
    expect(getSafeCallbackPath("/blog\tpost")).toBeNull();
    expect(getSafeCallbackPath("/blog\u007Fpost")).toBeNull();
  });

  it("rejects a value longer than 512 characters", () => {
    const longest = `/${"a".repeat(511)}`;
    expect(getSafeCallbackPath(longest)).toBe(longest);
    expect(getSafeCallbackPath(`${longest}a`)).toBeNull();
  });
});

describe("getSafeAuthCallbackPath", () => {
  it("keeps a safe path that is not the auth page", () => {
    expect(getSafeAuthCallbackPath("/")).toBe("/");
    expect(getSafeAuthCallbackPath("/dashboard")).toBe("/dashboard");
    expect(getSafeAuthCallbackPath("/dashboard/auth")).toBe("/dashboard/auth");
    expect(getSafeAuthCallbackPath("/blog/a-post?page=2#comments")).toBe(
      "/blog/a-post?page=2#comments",
    );
  });

  it("rejects the auth page and every path under it", () => {
    expect(getSafeAuthCallbackPath("/auth")).toBeNull();
    expect(getSafeAuthCallbackPath("/auth/")).toBeNull();
    expect(getSafeAuthCallbackPath("/auth?callbackURL=%2Fdashboard")).toBeNull();
    expect(getSafeAuthCallbackPath("/auth/step")).toBeNull();
    expect(getSafeAuthCallbackPath("/blog/../auth")).toBeNull();
    expect(getSafeAuthCallbackPath("/auth/../auth")).toBeNull();
  });

  it("rejects an unsafe or missing value like the base validator", () => {
    expect(getSafeAuthCallbackPath(null)).toBeNull();
    expect(getSafeAuthCallbackPath("//evil.example")).toBeNull();
    expect(getSafeAuthCallbackPath("https://evil.example/auth")).toBeNull();
  });
});

describe("buildAuthLoginPath", () => {
  it("encodes the path into the login URL", () => {
    expect(buildAuthLoginPath("/blog/a-post")).toBe(
      "/auth?callbackURL=%2Fblog%2Fa-post",
    );
  });

  it("encodes a Persian path", () => {
    expect(buildAuthLoginPath("/مقالات")).toBe(
      `/auth?callbackURL=${encodeURIComponent("/مقالات")}`,
    );
  });

  it("falls back to the plain login URL for an unsafe path", () => {
    expect(buildAuthLoginPath("//evil.example")).toBe("/auth");
    expect(buildAuthLoginPath("")).toBe("/auth");
  });
});

describe("buildOnboardingPath", () => {
  it("keeps a safe return path on the onboarding URL", () => {
    expect(buildOnboardingPath("/blog/a-post")).toBe(
      "/onboarding?callbackURL=%2Fblog%2Fa-post",
    );
  });

  it("drops an unsafe or missing path", () => {
    expect(buildOnboardingPath(null)).toBe("/onboarding");
    expect(buildOnboardingPath("//evil.example")).toBe("/onboarding");
    expect(buildOnboardingPath("https://evil.example")).toBe("/onboarding");
  });
});
