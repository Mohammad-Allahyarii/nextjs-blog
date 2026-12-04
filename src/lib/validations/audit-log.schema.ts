import { z } from "zod";

import {
  AUDIT_ACTIONS,
  AUDIT_TARGET_TYPES,
  type AuditAction,
  type AuditTargetType,
} from "@/src/lib/constants/audit.constants";
import { isTehranDay } from "@/src/lib/utils/tehran-day";

// Everything below comes from the browser (searchParams) and is treated as
// untrusted. An invalid filter falls back to "no filter" and an invalid page
// to the first page, so a hand-written URL can never break the page.
// `meta` is not a filter and is therefore never read here.

const KNOWN_ACTIONS: ReadonlySet<string> = new Set<string>(AUDIT_ACTIONS);
const KNOWN_TARGET_TYPES: ReadonlySet<string> = new Set<string>(
  AUDIT_TARGET_TYPES,
);

const isAuditAction = (value: unknown): value is AuditAction =>
  typeof value === "string" && KNOWN_ACTIONS.has(value);

const isAuditTargetType = (value: unknown): value is AuditTargetType =>
  typeof value === "string" && KNOWN_TARGET_TYPES.has(value);

// A repeated query parameter (?action=post:create&action=tag:merge) resolves
// to its first value.
const firstValue = (value: unknown): string | undefined => {
  if (Array.isArray(value)) {
    const [first] = value;
    return typeof first === "string" ? first : undefined;
  }

  return typeof value === "string" ? value : undefined;
};

// A repeated value resolves to its first, an empty value means "no filter".
const textParam = (max: number) =>
  z.preprocess(
    (value) => {
      const text = firstValue(value)?.trim();
      return text ? text : undefined;
    },
    z.string().max(max).optional().catch(undefined),
  );

const dayParam = z.preprocess(
  firstValue,
  z
    .string()
    .trim()
    .refine(isTehranDay)
    .optional()
    .catch(undefined),
);

export const auditLogSearchSchema = z
  .object({
    page: z.preprocess(
      firstValue,
      z.coerce.number().int().min(1).max(10000).catch(1),
    ),
    actor: textParam(64),
    action: z.preprocess(
      firstValue,
      z.custom<AuditAction>(isAuditAction).optional().catch(undefined),
    ),
    targetType: z.preprocess(
      firstValue,
      z.custom<AuditTargetType>(isAuditTargetType).optional().catch(undefined),
    ),
    targetId: textParam(100),
    // Both dates are read as Tehran days, and `to` includes its own day.
    from: dayParam,
    to: dayParam,
  })
  .transform((params) => {
    const { from, to } = params;
    if (from === undefined || to === undefined || from <= to) {
      return params;
    }

    // YYYY-MM-DD compares chronologically as plain text.
    return { ...params, from: to, to: from };
  });

export type AuditLogSearchParams = z.infer<typeof auditLogSearchSchema>;
