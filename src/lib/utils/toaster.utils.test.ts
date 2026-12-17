import { describe, expect, it } from "vitest";

import { getToasterMode } from "@/src/lib/utils/toaster.utils";

describe("getToasterMode", () => {
  it("detects the dashboard routes", () => {
    expect(getToasterMode("/dashboard")).toBe("dashboard");
    expect(getToasterMode("/dashboard/posts")).toBe("dashboard");
    expect(getToasterMode("/dashboard/admin/users/3")).toBe("dashboard");
  });

  it("keeps the auth and onboarding routes plain", () => {
    expect(getToasterMode("/auth")).toBe("plain");
    expect(getToasterMode("/auth/reset")).toBe("plain");
    expect(getToasterMode("/onboarding")).toBe("plain");
    expect(getToasterMode("/onboarding/step")).toBe("plain");
  });

  it("treats every other route as a public page", () => {
    expect(getToasterMode("/")).toBe("public");
    expect(getToasterMode("/blog")).toBe("public");
    expect(getToasterMode("/blog/my-post")).toBe("public");
    expect(getToasterMode("/categories")).toBe("public");
  });
});
