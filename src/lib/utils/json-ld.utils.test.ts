import { describe, expect, it } from "vitest";

import { serializeJsonLd } from "@/src/lib/utils/json-ld.utils";

describe("serializeJsonLd", () => {
  it("keeps the JSON value while escaping every angle bracket", () => {
    const value = {
      headline: "</script><script>alert(1)</script>",
      author: { name: "a < b" },
    };
    const serialized = serializeJsonLd(value);

    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain("</script>");
    expect(JSON.parse(serialized)).toEqual(value);
  });
});
