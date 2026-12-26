import { describe, expect, it } from "vitest";

import { buttonVariants } from "@/src/components/common/Button";

describe("buttonVariants", () => {
  it("keeps the primary colour and the size without an important override", () => {
    const classes = buttonVariants({ variant: "primary", size: "md" });

    expect(classes).toContain("text-on-primary");
    expect(classes).not.toContain("text-on-primary!");
    expect(classes).toContain("text-label-md");
  });

  it("keeps the primary colour on the link variant", () => {
    const classes = buttonVariants({ variant: "link" });

    expect(classes).toContain("text-primary");
    expect(classes).toContain("text-label-md");
  });

  it("keeps every variant colour next to the size type", () => {
    expect(buttonVariants({ variant: "soft" })).toContain(
      "text-primary-soft-foreground",
    );
    expect(buttonVariants({ variant: "secondary" })).toContain(
      "text-foreground",
    );
    expect(buttonVariants({ variant: "outline" })).toContain("text-foreground");
    expect(buttonVariants({ variant: "ghost" })).toContain(
      "text-muted-foreground",
    );
    expect(buttonVariants({ variant: "danger" })).toContain("text-on-primary");
  });
});
