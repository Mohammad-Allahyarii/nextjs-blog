import Badge from "@/src/components/ui/badge";
import {
  AUDIT_ACTION_LABELS,
  AUDIT_DESTRUCTIVE_ACTIONS,
  isAuditAction,
} from "@/src/lib/constants/audit-log.constants";

type AuditLogActionBadgeProps = {
  /** Stored as plain text, so an old row still renders something. */
  action: string;
  className?: string;
};

export default function AuditLogActionBadge({
  action,
  className,
}: AuditLogActionBadgeProps) {
  const known = isAuditAction(action);
  const label = known ? AUDIT_ACTION_LABELS[action] : action;
  const destructive = known && AUDIT_DESTRUCTIVE_ACTIONS.has(action);

  return (
    <Badge variant={destructive ? "danger" : "neutral"} className={className}>
      {label}
    </Badge>
  );
}
