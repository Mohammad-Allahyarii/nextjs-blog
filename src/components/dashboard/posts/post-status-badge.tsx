import type { PostStatus } from "@/src/generated/prisma/enums";
import Badge, { type BadgeVariant } from "@/src/components/ui/badge";
import { POST_STATUS_LABELS } from "@/src/lib/constants/post-status.constants";

const STATUS_VARIANTS: Record<PostStatus, BadgeVariant> = {
  DRAFT: "neutral",
  PENDING: "warning",
  PUBLISHED: "success",
  REJECTED: "danger",
  ARCHIVED: "neutral",
};

type PostStatusBadgeProps = {
  status: PostStatus;
};

export default function PostStatusBadge({ status }: PostStatusBadgeProps) {
  return (
    <Badge variant={STATUS_VARIANTS[status]}>{POST_STATUS_LABELS[status]}</Badge>
  );
}
