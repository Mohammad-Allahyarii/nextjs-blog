import { Suspense } from "react";

import ModerationCommentsList from "@/src/components/dashboard/comments/moderation/moderation-comments-list";
import ModerationCommentsSkeleton from "@/src/components/dashboard/comments/moderation/moderation-comments-skeleton";
import ModerationCommentsToolbar from "@/src/components/dashboard/comments/moderation/moderation-comments-toolbar";
import EmptyState from "@/src/components/ui/empty-state";
import PageHeader from "@/src/components/ui/page-header";
import Pagination from "@/src/components/ui/pagination";
import { COMMENT_MODERATION_PAGE_SIZE } from "@/src/lib/constants/comments.constants";
import { requirePermission } from "@/src/lib/dal";
import { listCommentsForModeration } from "@/src/lib/db/comment-moderation";
import { getCommentModerationHref } from "@/src/lib/utils/comment-moderation.utils";
import { commentModerationParamsSchema } from "@/src/lib/validations/comment-moderation.schema";

type CommentModerationPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const CommentModerationPage = ({
  searchParams,
}: CommentModerationPageProps) => {
  return (
    <div className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard">
      <PageHeader
        title="مدیریت دیدگاه‌ها"
        description="دیدگاه‌های کاربران را تأیید، رد یا حذف کنید."
      />
      <Suspense fallback={<ModerationCommentsSkeleton />}>
        <CommentModerationContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
};

async function CommentModerationContent({
  searchParams,
}: CommentModerationPageProps) {
  // Layouts are not re-run on client navigation, so the page checks its own
  // permission before reading anything from the browser.
  await requirePermission({ comment: ["moderate"] });

  // Every field falls back to a safe default, so this cannot throw on a
  // hand-written URL.
  const params = commentModerationParamsSchema.parse(await searchParams);

  const deleted = params.deleted === "1";
  const status = params.status ?? "PENDING";

  const result = await listCommentsForModeration({
    status,
    deleted,
    q: params.q,
    page: params.page,
  });

  const hasFilter = params.q !== undefined;

  return (
    <>
      <ModerationCommentsToolbar status={status} deleted={deleted} q={params.q} />

      {result.total === 0 ? (
        deleted ? (
          <EmptyState
            title="دیدگاه حذف‌شده‌ای نیست"
            description="هر دیدگاهی که حذف شود اینجا نمایش داده می‌شود."
          />
        ) : hasFilter ? (
          <EmptyState
            title="دیدگاهی پیدا نشد"
            description="فیلترها را تغییر دهید یا عبارت جستجو را ساده‌تر کنید."
          />
        ) : (
          <EmptyState
            title="صف بررسی خالی است"
            description="وقتی دیدگاهی برای بررسی ثبت شود اینجا نمایش داده می‌شود."
          />
        )
      ) : (
        <ModerationCommentsList items={result.items} deleted={deleted} />
      )}

      {result.total > 0 ? (
        <Pagination
          page={result.page}
          pageCount={result.pageCount}
          total={result.total}
          pageSize={COMMENT_MODERATION_PAGE_SIZE}
          itemLabel="دیدگاه"
          getHref={(page) =>
            getCommentModerationHref({
              status,
              deleted,
              q: params.q,
              page,
            })
          }
        />
      ) : null}
    </>
  );
}

export default CommentModerationPage;
