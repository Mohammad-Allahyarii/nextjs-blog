import type { CommentStatus } from "@/src/generated/prisma/enums";
import Badge, { type BadgeVariant } from "@/src/components/ui/badge";
import { COMMENT_STATUS_LABELS } from "@/src/lib/constants/comment-status.constants";

const STATUS_VARIANTS: Record<CommentStatus, BadgeVariant> = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  SPAM: "neutral",
};

type CommentStatusBadgeProps = {
  status: CommentStatus;
  className?: string;
};

export default function CommentStatusBadge({
  status,
  className,
}: CommentStatusBadgeProps) {
  return (
    <Badge variant={STATUS_VARIANTS[status]} dot className={className}>
      {COMMENT_STATUS_LABELS[status]}
    </Badge>
  );
}
