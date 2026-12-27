import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { cn } from "@/src/lib/utils/ui.utils";

const globalsCss = fs.readFileSync(
  path.join(process.cwd(), "src/app/globals.css"),
  "utf8",
);

// Every custom type token defined in globals.css as --text-<name>: <size>.
// Line-height and weight companions (--text-<name>--line-height) do not match.
const typeTokens = [
  ...globalsCss.matchAll(/--text-([a-z0-9]+(?:-[a-z0-9]+)*):/g),
].map((match) => `text-${match[1]}`);

describe("cn", () => {
  it("reads the type tokens from globals.css", () => {
    expect(typeTokens).toEqual(
      expect.arrayContaining([
        "text-display-lg-mobile",
        "text-headline-lg",
        "text-body-md",
        "text-label-md",
      ]),
    );
  });

  it("keeps the text colour when a type class comes after it", () => {
    const merged = cn("inline-flex text-primary", "h-11 px-6 text-label-md");

    expect(merged).toContain("text-primary");
    expect(merged).toContain("text-label-md");
  });

  it("keeps the text colour when it comes after a type class", () => {
    const merged = cn("text-body-md text-foreground", "motion-fast");

    expect(merged).toContain("text-body-md");
    expect(merged).toContain("text-foreground");
  });

  it("keeps the colour and the size for every type token in globals.css", () => {
    for (const token of typeTokens) {
      const merged = cn("text-primary", token);

      expect(merged, token).toContain("text-primary");
      expect(merged, token).toContain(token);
    }
  });

  it("lets a later type class replace an earlier type class", () => {
    expect(cn("text-label-sm", "text-label-md")).toBe("text-label-md");
  });

  it("lets a later colour replace an earlier colour", () => {
    expect(cn("text-primary", "text-danger")).toBe("text-danger");
  });

  it("lets a later control height replace an earlier one", () => {
    expect(cn("h-control-md", "h-auto")).toBe("h-auto");
    expect(cn("size-control-md", "size-control-touch")).toBe(
      "size-control-touch",
    );
  });

  it("lets a later minimum height replace a control minimum height", () => {
    expect(cn("min-h-control-md", "min-h-0")).toBe("min-h-0");
    expect(cn("max-lg:min-h-control-touch", "max-lg:min-h-0")).toBe(
      "max-lg:min-h-0",
    );
  });

  it("lets a later icon size replace an earlier icon size", () => {
    expect(cn("[&_svg]:size-icon-lg", "[&_svg]:size-icon-sm")).toBe(
      "[&_svg]:size-icon-sm",
    );
  });
});
