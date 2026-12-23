import type { ReactNode } from "react";

import PostHeroImage from "@/src/components/blog/post-hero-image";
import PostContent from "@/src/components/common/post-content";
import PostFormNotice from "@/src/components/dashboard/posts/post-form-notice";
import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import Avatar from "@/src/components/ui/avatar";
import Badge from "@/src/components/ui/badge";
import Card from "@/src/components/ui/card";
import { PostStatus } from "@/src/generated/prisma/enums";
import type { StaffPostDetail as StaffPostDetailData } from "@/src/lib/types/post-review.types";
import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";

const EMPTY_CATEGORY = "بدون دسته‌بندی";
const EMPTY_TAGS = "ندارد";
const UNPUBLISHED = "منتشر نشده";
const SELF_REVIEW_NOTICE = "این مقاله‌ی شماست و نمی‌توانید آن را بررسی کنید.";
const SUBMITTED_LABEL = "ارسال‌شده در";
const EXCERPT_LABEL = "چکیده:";
const TAGS_LABEL = "برچسب‌ها:";

type StaffPostDetailProps = {
  post: StaffPostDetailData;
  cloudName: string | undefined;
  isOwnPost: boolean;
  className?: string;
};

function InfoRow({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <dt className="text-label-sm text-subtle-foreground">{label}</dt>
      <dd className="break-words text-body-sm text-foreground">{children}</dd>
    </div>
  );
}

function TagList({ tags }: { tags: StaffPostDetailData["tags"] }) {
  if (tags.length === 0) {
    return <>{EMPTY_TAGS}</>;
  }

  return (
    <ul className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li
          key={tag.id}
          className="inline-flex items-center rounded-chip bg-surface-muted px-2.5 py-0.5 text-label-sm text-muted-foreground"
        >
          {tag.name}
        </li>
      ))}
    </ul>
  );
}

export default function StaffPostDetail({
  post,
  cloudName,
  isOwnPost,
  className,
}: StaffPostDetailProps) {
  return (
    <div className={cn("flex flex-col gap-grid", className)}>
      {post.status === PostStatus.REJECTED && post.rejectionReason ? (
        <PostFormNotice tone="danger" title="دلیل رد">
          {post.rejectionReason}
        </PostFormNotice>
      ) : null}

      {isOwnPost ? (
        <PostFormNotice tone="info" title="مقاله‌ی شما">
          {SELF_REVIEW_NOTICE}
        </PostFormNotice>
      ) : null}

      <article className="min-w-0 overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <header className="flex flex-col gap-3 border-b border-rule-line bg-surface-notebook px-card py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar name={post.authorName} />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-label-md text-foreground">
                {post.authorName}
              </span>
              <span className="truncate text-body-sm text-muted-foreground tabular-nums">
                {SUBMITTED_LABEL} {formatDate(post.createdAt.toISOString())}
              </span>
            </div>
          </div>

          <Badge variant="info" className="self-start sm:self-auto">
            {post.categoryName ?? EMPTY_CATEGORY}
          </Badge>
        </header>

        <div className="flex min-w-0 flex-col gap-4 p-card">
          <PostHeroImage
            coverImage={post.coverImage}
            cloudName={cloudName}
            alt={post.title}
          />

          {post.excerpt !== null ? (
            <p className="break-words rounded-control border border-rule-line bg-surface-notebook p-card text-body-md text-muted-foreground">
              <span className="text-label-sm text-subtle-foreground">
                {EXCERPT_LABEL}{" "}
              </span>
              {post.excerpt}
            </p>
          ) : null}

          <div className="min-w-0 break-words">
            <PostContent source={post.content} cloudName={cloudName} />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t border-rule-line pt-3">
            <span className="text-label-sm text-subtle-foreground">
              {TAGS_LABEL}
            </span>
            <TagList tags={post.tags} />
          </div>
        </div>
      </article>

      <Card>
        <dl className="grid gap-4 sm:grid-cols-2">
          <InfoRow label="وضعیت">
            <PostStatusBadge status={post.status} />
          </InfoRow>
          <InfoRow label="آخرین به‌روزرسانی">
            {formatDate(post.updatedAt.toISOString())}
          </InfoRow>
          <InfoRow label="تاریخ انتشار">
            {post.publishedAt === null
              ? UNPUBLISHED
              : formatDate(post.publishedAt.toISOString())}
          </InfoRow>
          {post.reviewedAt !== null && post.reviewerName !== null ? (
            <InfoRow label="بررسی‌شده توسط">
              {post.reviewerName} — {formatDate(post.reviewedAt.toISOString())}
            </InfoRow>
          ) : null}
        </dl>
      </Card>
    </div>
  );
}
