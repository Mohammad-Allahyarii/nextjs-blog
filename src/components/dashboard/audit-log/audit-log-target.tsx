import Link from "next/link";

import { cn } from "@/src/lib/utils/ui.utils";

type AuditLogTargetProps = {
  targetName: string;
  targetHref: string | null;
  className?: string;
};

/** The target name, linked only when an existing page can show it. */
export default function AuditLogTarget({
  targetName,
  targetHref,
  className,
}: AuditLogTargetProps) {
  if (targetHref !== null) {
    return (
      <Link
        href={targetHref}
        className={cn(
          "focus-ring motion-fast rounded-control text-primary hover:text-primary-hover hover:underline",
          className,
        )}
      >
        {targetName}
      </Link>
    );
  }

  return <span className={className}>{targetName}</span>;
}
