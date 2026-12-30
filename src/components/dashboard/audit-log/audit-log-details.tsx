import type { Prisma } from "@/src/generated/prisma/client";
import {
  getAuditDurationLabel,
  getAuditMetaKeyLabel,
  getAuditStatusLabel,
} from "@/src/lib/constants/audit-log.constants";
import { getRoleLabel, isKnownRole } from "@/src/lib/types/user.types";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { cn } from "@/src/lib/utils/ui.utils";

// A meta value is printed as text. It is never parsed as HTML and never used
// to build a URL: React escapes every string it renders here.
const META_INLINE_LIMIT = 80;
const STATUS_KEYS = new Set([
  "status",
  "fromStatus",
  "toStatus",
  "previousStatus",
]);

function isJsonObject(value: Prisma.JsonValue): value is Prisma.JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function formatScalar(
  value: string | number | boolean | null,
  key: string | null,
  action: string | undefined,
): string {
  if (value === null) return "—";
  if (typeof value === "boolean") return value ? "بله" : "خیر";

  if (typeof value === "number") {
    if (key === "durationSeconds") {
      const label = getAuditDurationLabel(value);
      if (label !== null) return label;
    }
    return toPersianDigits(String(value));
  }

  if (key !== null && STATUS_KEYS.has(key)) {
    const label = getAuditStatusLabel(value);
    if (label !== null) return label;
  }

  if (
    (key === "from" || key === "to") &&
    (action === "user:set-role" || isKnownRole(value))
  ) {
    return getRoleLabel(value) ?? value;
  }

  return value;
}

// An array item gets a numbered prefix instead of a key label.
const ARRAY_INDEX_LABEL = /^[۰-۹]+\.$/;

function collectEntry(
  label: string | null,
  value: Prisma.JsonValue,
  key: string | null,
  action: string | undefined,
  depth: number,
  lines: string[],
): void {
  const indent = " ".repeat(depth * 2);

  if (isJsonObject(value)) {
    const entries = Object.entries(value);
    if (entries.length === 0) {
      if (label !== null) lines.push(`${indent}${label}: —`);
      return;
    }

    if (label !== null) lines.push(`${indent}${label}:`);
    const childDepth = label === null ? depth : depth + 1;

    for (const [childKey, childValue] of entries) {
      collectEntry(
        getAuditMetaKeyLabel(childKey),
        childValue ?? null,
        childKey,
        action,
        childDepth,
        lines,
      );
    }
    return;
  }

  if (Array.isArray(value)) {
    if (label !== null) lines.push(`${indent}${label}:`);
    const childDepth = label === null ? depth : depth + 1;

    value.forEach((item, index) => {
      collectEntry(
        `${toPersianDigits(String(index + 1))}.`,
        item ?? null,
        null,
        action,
        childDepth,
        lines,
      );
    });
    return;
  }

  const formatted = formatScalar(value, key, action);
  if (label === null) {
    lines.push(`${indent}${formatted}`);
  } else if (ARRAY_INDEX_LABEL.test(label)) {
    lines.push(`${indent}${label} ${formatted}`);
  } else {
    lines.push(`${indent}${label}: ${formatted}`);
  }
}

/**
 * Turns a JSON meta into Persian lines: known keys get Persian labels, unknown
 * keys get a generic label, and nested objects and arrays are listed as text.
 */
export function toMetaLines(
  meta: Prisma.JsonValue,
  action?: string,
): string[] {
  if (meta === null) return [];

  const lines: string[] = [];

  if (isJsonObject(meta)) {
    for (const [key, value] of Object.entries(meta)) {
      collectEntry(
        getAuditMetaKeyLabel(key),
        value ?? null,
        key,
        action,
        0,
        lines,
      );
    }
    return lines;
  }

  collectEntry(null, meta, null, action, 0, lines);
  return lines;
}

type AuditLogDetailsProps = {
  meta: Prisma.JsonValue;
  /** The action gives some values, such as role names, their label. */
  action?: string;
  className?: string;
};

export default function AuditLogDetails({
  meta,
  action,
  className,
}: AuditLogDetailsProps) {
  const lines = toMetaLines(meta, action);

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
