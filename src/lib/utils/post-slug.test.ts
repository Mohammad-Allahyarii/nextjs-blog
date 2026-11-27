import { describe, expect, it } from "vitest";

import { POST_SLUG_MAX_LENGTH } from "@/src/lib/constants/post.constants";
import { generatePostSlug } from "@/src/lib/utils/post-slug";
import { SLUG_PATTERN } from "@/src/lib/utils/slug";

describe("generatePostSlug", () => {
  it("uses the generated prefix and twelve lowercase hex characters", () => {
    expect(generatePostSlug()).toMatch(/^post-[0-9a-f]{12}$/);
  });

  it("always passes the shared slug pattern", () => {
    expect(generatePostSlug()).toMatch(SLUG_PATTERN);
  });

  it("stays within the slug length limit", () => {
    expect(generatePostSlug().length).toBeLessThanOrEqual(POST_SLUG_MAX_LENGTH);
  });

  it("returns a different value on every call", () => {
    expect(generatePostSlug()).not.toBe(generatePostSlug());
  });
});
