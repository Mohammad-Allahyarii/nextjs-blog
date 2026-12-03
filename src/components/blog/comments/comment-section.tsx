import { connection } from "next/server";

import { ButtonLink } from "@/src/components/common/Button";
import Skeleton from "@/src/components/ui/skeleton";
import { getSession } from "@/src/lib/dal";
import { getPostComments } from "@/src/lib/db/comments";
import CommentForm from "./comment-form";
import CommentList from "./comment-list";

const SECTION_TITLE = "دیدگاه‌ها";
const GUEST_MESSAGE = "برای نوشتن دیدگاه ابتدا وارد حساب کاربری شوید.";
const AUTH_LINK_LABEL = "ورود به حساب";

type CommentSectionProps = {
  postId: number;
};

export function CommentSectionSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}

/**
 * Reads the viewer and the first page of comments itself, so the cached article
 * around it stays static and only this boundary waits for the database.
 */
export default async function CommentSection({ postId }: CommentSectionProps) {
  // The session read builds a `new Date()` inside Better Auth, and synchronous
  // clock reads cannot be deferred by a Suspense boundary alone: without this
  // call the prerender throws instead of leaving a dynamic hole.
  await connection();

  const session = await getSession();
  const viewerId = session?.user.id ?? null;

  const { comments, nextCursor } = await getPostComments({ postId, viewerId });

  return (
    <section className="flex flex-col gap-6 border-t border-border pt-grid">
      <h2 className="text-headline-sm text-foreground">{SECTION_TITLE}</h2>

      {viewerId === null ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-body-sm text-muted-foreground">{GUEST_MESSAGE}</p>
          <ButtonLink href="/auth" variant="outline" size="sm">
            {AUTH_LINK_LABEL}
          </ButtonLink>
        </div>
      ) : (
        <CommentForm postId={postId} />
      )}

      <CommentList
        postId={postId}
        initialComments={comments}
        initialNextCursor={nextCursor}
        canReply={viewerId !== null}
      />
    </section>
  );
}
