import { Suspense } from "react";

import { z } from "zod";

import { ButtonLink } from "@/src/components/common/Button";
import AuthorCommentList from "@/src/components/dashboard/comments/author/author-comment-list";
import AuthorCommentListSkeleton from "@/src/components/dashboard/comments/author/author-comment-list-skeleton";
import ChatBubbleIcon from "@/src/components/icons/chat-bubble-icon";
import EmptyState from "@/src/components/ui/empty-state";
import PageHeader from "@/src/components/ui/page-header";
import { requirePermission } from "@/src/lib/dal";
import { listAuthorComments } from "@/src/lib/db/author-comments";

const cursorParamsSchema = z.object({
  cursor: z.string().min(1).max(100).optional(),
});

type CommentsPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const CommentsPage = ({ searchParams }: CommentsPageProps) => {
  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <PageHeader title="نظرات نوشته‌های من" />
      <Suspense fallback={<AuthorCommentListSkeleton />}>
        <CommentsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
};

async function CommentsContent({ searchParams }: CommentsPageProps) {
  // Layouts are not re-run on client navigation, so the page checks its own
  // permission as well.
  const session = await requirePermission({ post: ["create"] });

  const parsed = cursorParamsSchema.safeParse(await searchParams);
  const rawCursor = parsed.success ? parsed.data.cursor : undefined;
  const cursor =
    rawCursor !== undefined && /^\d+$/.test(rawCursor)
      ? Number(rawCursor)
      : undefined;

  const { items, nextCursor } = await listAuthorComments(
    session.user.id,
    cursor,
  );

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ChatBubbleIcon className="size-6" />}
        title="هنوز نظری روی نوشته‌های تو ثبت نشده است."
      />
    );
  }

  return (
    <section
      aria-label="نظرات نوشته‌های من"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <AuthorCommentList items={items} />

      {nextCursor !== null ? (
        <div className="flex justify-center border-t border-border px-card py-4">
          <ButtonLink
            href={`/dashboard/comments?cursor=${nextCursor}`}
            variant="outline"
          >
            نمایش نظرات بیشتر
          </ButtonLink>
        </div>
      ) : null}
    </section>
  );
}

export default CommentsPage;
