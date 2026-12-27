import { describe, expect, it } from "vitest";

import { buttonVariants } from "@/src/components/common/Button";
import { cn } from "@/src/lib/utils/ui.utils";

describe("buttonVariants", () => {
  it("keeps the primary colour and the desktop size without an important override", () => {
    const classes = buttonVariants({ variant: "primary", size: "md" });

    expect(classes).toContain("text-on-primary");
    expect(classes).not.toContain("text-on-primary!");
    expect(classes).toContain("text-label-lg");
    // Text buttons use a minimum height plus padding, so a wrapped label grows them.
    expect(classes).toContain("min-h-control-md");
    expect(classes).toContain("max-lg:min-h-control-touch");
    expect(classes.split(" ")).not.toContain("h-control-md");
    expect(classes).toContain("py-1");
    expect(classes).toContain("whitespace-normal");
    expect(classes).toContain("px-8");
    expect(classes).toContain("max-lg:px-5");
    expect(classes).toContain("size-icon-lg");
  });

  it("sizes sm, lg and the icon buttons from the control and icon tokens", () => {
    const sm = buttonVariants({ size: "sm" });
    expect(sm).toContain("min-h-control-sm");
    expect(sm).toContain("max-lg:min-h-control-touch");
    expect(sm.split(" ")).not.toContain("h-control-sm");
    expect(sm).toContain("px-4");
    expect(sm).toContain("text-label-sm");
    expect(sm).toContain("size-icon-sm");

    const lg = buttonVariants({ size: "lg" });
    expect(lg).toContain("min-h-control-touch");
    expect(lg).toContain("px-8");
    expect(lg).toContain("text-label-lg");

    // Icon sizes keep fixed square dimensions.
    const icon = buttonVariants({ size: "icon" });
    expect(icon).toContain("size-control-md");
    expect(icon).toContain("whitespace-nowrap");
    expect(icon).toContain("max-lg:size-control-touch");
    expect(icon).toContain("size-icon-lg");

    const iconSm = buttonVariants({ size: "icon-sm" });
    expect(iconSm).toContain("size-control-xs");
    expect(iconSm).toContain("max-lg:size-control-touch");
    expect(iconSm).toContain("size-icon-md");

    const iconLg = buttonVariants({ size: "icon-lg" });
    expect(iconLg).toContain("size-control-touch");
  });

  it("keeps the primary colour on the link variant and drops the box", () => {
    const classes = cn(buttonVariants({ variant: "link" }));

    expect(classes).toContain("text-primary");
    expect(classes).toContain("text-label-md");
    expect(classes).toContain("h-auto");
    expect(classes).toContain("p-0");
    expect(classes).not.toContain("px-8");
    expect(classes).not.toContain("px-5");
    expect(classes).not.toContain("min-h-control-md");
    expect(classes).not.toContain("min-h-control-touch");
    expect(classes).not.toContain("max-lg:min-h-control-touch");
  });

  it("lets a later height override replace the minimum height", () => {
    const classes = cn(buttonVariants({ size: "md" }), "min-h-0");

    expect(classes).toContain("min-h-0");
    expect(classes).not.toContain("min-h-control-md");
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
  });

  it("makes danger soft for rows and solid only for confirm dialogs", () => {
    const soft = buttonVariants({ variant: "danger" });
    expect(soft).toContain("bg-danger-soft");
    expect(soft).toContain("text-danger");

    const solid = buttonVariants({ variant: "danger-solid" });
    expect(solid).toContain("bg-danger");
    expect(solid).toContain("text-on-primary");
    expect(solid).not.toContain("bg-danger-soft");
  });

  it("turns the press motion off under reduced motion", () => {
    const classes = buttonVariants();

    expect(classes).toContain("motion-reduce:active:scale-100");
    expect(classes).toContain("motion-reduce:transition-none");
    expect(classes).toContain("gap-2");
    expect(classes).toContain("focus-ring");
  });
});
