// Builds every audit log link from one place, so a filter change always keeps
// the other filters and always starts at page 1.
//
// The result is a query-only URL ("?..."), which keeps the current path, exactly
// like the users page. `page` is only written when it is above 1.

import type { AuditLogSearchParams } from "@/src/lib/validations/audit-log.schema";

export type AuditLogFilterOverrides = {
  actor?: string;
  action?: AuditLogSearchParams["action"];
  targetType?: AuditLogSearchParams["targetType"];
  targetId?: string;
  from?: string;
  to?: string;
  /** Only pagination asks for a page other than the first. */
  page?: number;
};

// One fixed order, so the same filters always produce the same URL.
const FILTER_KEYS = [
  "actor",
  "action",
  "targetType",
  "targetId",
  "from",
  "to",
] as const;

export function buildAuditLogHref(
  params: AuditLogSearchParams,
  overrides: AuditLogFilterOverrides = {},
): string {
  // An explicit `undefined` override removes that filter.
  const next: AuditLogFilterOverrides = { ...params, ...overrides };
  const search = new URLSearchParams();

  for (const key of FILTER_KEYS) {
    const value = next[key];

    if (typeof value === "string" && value !== "") {
      search.set(key, value);
    }
  }

  // Any filter change starts from the first page again.
  const page = overrides.page ?? 1;
  if (page > 1) search.set("page", String(page));

  const query = search.toString();
  return query ? `?${query}` : "?";
}

/** The page URLs below only ever add a page number to the current filters. */
export function getAuditLogPageHref(
  params: AuditLogSearchParams,
): (page: number) => string {
  return (page) => buildAuditLogHref(params, { page });
}
