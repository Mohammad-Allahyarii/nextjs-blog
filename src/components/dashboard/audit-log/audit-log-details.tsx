import type { Prisma } from "@/src/generated/prisma/client";
import { cn } from "@/src/lib/utils/ui.utils";

// A meta value is printed as text. It is never parsed as HTML and never used
// to build a URL: React escapes every string it renders here.
const META_INLINE_LIMIT = 80;

function toMetaValue(value: Prisma.JsonValue): string {
  if (value === null) return "null";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  return JSON.stringify(value) ?? "";
}

// Objects become a `key: value` list and arrays a numbered list, so a JSON meta
// reads as text instead of a blob.
export function toMetaLines(meta: Prisma.JsonValue): string[] {
  if (meta === null) return [];
  if (typeof meta === "string") return [meta];
  if (typeof meta === "number" || typeof meta === "boolean") {
    return [String(meta)];
  }

  if (Array.isArray(meta)) {
    // A sparse array has missing slots, which JSON writes as null too.
    return meta.map(
      (value, index) => `${index + 1}. ${toMetaValue(value ?? null)}`,
    );
  }

  // The generated type marks every key optional, so a missing value would
  // otherwise reach the formatter as undefined.
  return Object.entries(meta).map(
    ([key, value]) => `${key}: ${toMetaValue(value ?? null)}`,
  );
}

type AuditLogDetailsProps = {
  meta: Prisma.JsonValue;
  className?: string;
};

export default function AuditLogDetails({
  meta,
  className,
}: AuditLogDetailsProps) {
  const lines = toMetaLines(meta);

  if (lines.length === 0) {
    return (
      <span className={cn("text-label-sm text-subtle-foreground", className)}>
        —
      </span>
    );
  }

  const text = lines.join("\n");

  if (text.length <= META_INLINE_LIMIT) {
    return (
      <span
        className={cn(
          "block whitespace-pre-line break-words text-body-sm text-muted-foreground",
          className,
        )}
      >
        {text}
      </span>
    );
  }

  // The summary is only a shortened copy; the full text stays in <details>.
  return (
    <details className={cn("text-body-sm", className)}>
      <summary className="cursor-pointer truncate text-muted-foreground">
        {text.slice(0, META_INLINE_LIMIT).replace(/\n/g, " ")}…
      </summary>
      <span className="mt-1 block whitespace-pre-line break-words text-foreground">
        {text}
      </span>
    </details>
  );
}
