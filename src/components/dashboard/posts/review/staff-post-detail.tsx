import type { ReactNode } from "react";

import PostHeroImage from "@/src/components/blog/post-hero-image";
import PostContent from "@/src/components/common/post-content";
import PostFormNotice from "@/src/components/dashboard/posts/post-form-notice";
import PostStatusBadge from "@/src/components/dashboard/posts/post-status-badge";
import Card from "@/src/components/ui/card";
import { PostStatus } from "@/src/generated/prisma/enums";
import type { StaffPostDetail as StaffPostDetailData } from "@/src/lib/types/post-review.types";
import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";

const EMPTY_CATEGORY = "بدون دسته‌بندی";
const EMPTY_TAGS = "ندارد";
const UNPUBLISHED = "منتشر نشده";
const SELF_REVIEW_NOTICE = "این مقاله‌ی شماست و نمی‌توانید آن را بررسی کنید.";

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
    <div className={cn("flex flex-col gap-0.5", className)}>
      <dt className="text-label text-subtle-foreground">{label}</dt>
      <dd className="text-body-sm text-foreground">{children}</dd>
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
          className="inline-flex items-center rounded-chip bg-surface-muted px-3 py-1 text-body-sm text-muted-foreground"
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

      <Card>
        <dl className="grid gap-4 sm:grid-cols-2">
          <InfoRow label="نویسنده">{post.authorName}</InfoRow>
          <InfoRow label="وضعیت">
            <PostStatusBadge status={post.status} />
          </InfoRow>
          <InfoRow label="دسته‌بندی">{post.categoryName ?? EMPTY_CATEGORY}</InfoRow>
          <InfoRow label="برچسب‌ها">
            <TagList tags={post.tags} />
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
          {post.excerpt !== null ? (
            <InfoRow label="چکیده" className="sm:col-span-2">
              {post.excerpt}
            </InfoRow>
          ) : null}
        </dl>
      </Card>

      <Card>
        <div className="flex flex-col gap-6">
          <PostHeroImage
            coverImage={post.coverImage}
            cloudName={cloudName}
            alt={post.title}
          />
          <PostContent source={post.content} cloudName={cloudName} />
        </div>
      </Card>
    </div>
  );
}
