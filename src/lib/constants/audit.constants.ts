// Shared values for the audit log.
// Imported by both the browser and the server, so it must stay dependency free.

// Every record type that is written to the log today.
export const AUDIT_TARGET_TYPES = [
  "post",
  "comment",
  "user",
  "category",
  "tag",
  "settings",
] as const;

export type AuditTargetType = (typeof AUDIT_TARGET_TYPES)[number];

// Every action that is actually written to the log today.
// A new write site must add its action here, otherwise it does not compile.
export const AUDIT_ACTIONS = [
  // Own posts
  "post:create",
  "post:update",
  "post:delete",
  // Staff review
  "post:approve",
  "post:reject",
  "post:takedown",
  // Comment moderation
  "comment:approve",
  "comment:reject",
  "comment:spam",
  "comment:delete",
  // Taxonomy
  "category:create",
  "category:update",
  "category:delete",
  "tag:create",
  "tag:update",
  "tag:delete",
  "tag:merge",
  // User management
  "user:ban",
  "user:unban",
  "user:set-role",
  "user:revoke-sessions",
  // Site settings
  "settings:update",
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];
