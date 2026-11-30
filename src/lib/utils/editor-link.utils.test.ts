import { describe, expect, it } from "vitest";

import {
  EDITOR_LINK_ERROR_MESSAGE,
  editorLinkSchema,
} from "@/src/lib/utils/editor-link.utils";

function parse(value: string): ReturnType<typeof editorLinkSchema.safeParse> {
  return editorLinkSchema.safeParse(value);
}

describe("editorLinkSchema", () => {
  it("accepts http, https and mailto urls", () => {
    expect(parse("https://example.com/post").success).toBe(true);
    expect(parse("http://example.com").success).toBe(true);
    expect(parse("mailto:writer@example.com").success).toBe(true);
  });

  it("trims the surrounding whitespace", () => {
    const result = parse("  https://example.com  ");

    expect(result.success).toBe(true);
    expect(result.data).toBe("https://example.com");
  });

  it("rejects empty and whitespace-only values", () => {
    expect(parse("").success).toBe(false);
    expect(parse("   ").success).toBe(false);
  });

  it("rejects protocols other than http, https and mailto", () => {
    expect(parse("javascript:alert(1)").success).toBe(false);
    expect(parse("data:text/html,hello").success).toBe(false);
    expect(parse("ftp://example.com").success).toBe(false);
  });

  it("rejects a value longer than the maximum length", () => {
    const tooLong = `https://example.com/${"a".repeat(2000)}`;

    expect(parse(tooLong).success).toBe(false);
  });

  it("reports the shared message for every rejection", () => {
    const result = parse("javascript:alert(1)");

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(EDITOR_LINK_ERROR_MESSAGE);
  });
});
