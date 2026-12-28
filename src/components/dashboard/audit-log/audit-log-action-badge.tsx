import CheckIcon from "@/src/components/icons/check-icon";
import CloseIcon from "@/src/components/icons/close-icon";
import EditNoteIcon from "@/src/components/icons/edit-note-icon";
import SettingsIcon from "@/src/components/icons/settings-icon";
import UserIcon from "@/src/components/icons/user-icon";
import Badge, { type BadgeVariant } from "@/src/components/ui/badge";
import {
  AUDIT_ACTION_CONFIG,
  AUDIT_ACTION_LABELS,
  AUDIT_DESTRUCTIVE_ACTIONS,
  isAuditAction,
} from "@/src/lib/constants/audit-log.constants";

type AuditLogActionBadgeProps = {
  /** Stored as plain text, so an old row still renders something. */
  action: string;
  /** Shows the action icon (and the warning dot of a role change). */
  withIcon?: boolean;
  className?: string;
};

function ActionIcon({ icon }: { icon: string }) {
  switch (icon) {
    case "check":
    case "check_circle":
      return <CheckIcon className="size-3.5" />;
    case "close":
      return <CloseIcon className="size-3.5" />;
    case "edit":
    case "edit_note":
      return <EditNoteIcon className="size-3.5" />;
    case "settings":
      return <SettingsIcon className="size-3.5" />;
    case "user":
      return <UserIcon className="size-3.5" />;
    default:
      return null;
  }
}

const TONE_VARIANTS: Record<string, BadgeVariant> = {
  "primary-soft": "info",
  "danger-soft": "danger",
  neutral: "neutral",
};

export default function AuditLogActionBadge({
  action,
  withIcon = false,
  className,
}: AuditLogActionBadgeProps) {
  const known = isAuditAction(action);
  const label = known ? AUDIT_ACTION_LABELS[action] : action;

  if (!withIcon) {
    const destructive = known && AUDIT_DESTRUCTIVE_ACTIONS.has(action);

    return (
      <Badge variant={destructive ? "danger" : "neutral"} className={className}>
        {label}
      </Badge>
    );
  }

  const config = AUDIT_ACTION_CONFIG[action as keyof typeof AUDIT_ACTION_CONFIG];
  const tone = config?.tone ?? "neutral";
  const icon = config?.icon ?? "edit";
  const isRoleChange = action === "user:set-role";

  return (
    <Badge
      variant={isRoleChange ? "warning" : (TONE_VARIANTS[tone] ?? "neutral")}
      dot={isRoleChange}
      className={className}
    >
      {isRoleChange ? null : <ActionIcon icon={icon} />}
      {config?.label ?? action}
    </Badge>
  );
}
