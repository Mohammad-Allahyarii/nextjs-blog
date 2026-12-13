import { connection } from "next/server";

import { ButtonLink } from "@/src/components/common/Button";
import Skeleton from "@/src/components/ui/skeleton";
import { getSession } from "@/src/lib/dal";
import { getPostComments } from "@/src/lib/db/comments";
import CommentList from "./comment-list";

const SECTION_TITLE = "دیدگاه‌ها";
const SECTION_SUBTITLE = "فضایی برای تبادل اندیشه و نقد منصفانه";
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
    <section
      id="comments"
      className="mx-auto flex w-full max-w-reading scroll-mt-24 flex-col gap-6"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-headline-md text-foreground">{SECTION_TITLE}</h2>
        <p className="hidden text-body-sm text-muted-foreground sm:block">
          {SECTION_SUBTITLE}
        </p>
        {/* TODO(logic): approved comment count in the section title */}
      </div>

      {/* The signed-in composer lives in the list, so a new root comment can be
          patched into the list without re-reading the page. */}
      {viewerId === null ? (
        <div className="rounded-card bg-surface p-6 shadow-card">
          <div className="flex flex-col items-start gap-3">
            <p className="text-body-sm text-muted-foreground">{GUEST_MESSAGE}</p>
            <ButtonLink href="/auth" variant="outline" size="sm">
              {AUTH_LINK_LABEL}
            </ButtonLink>
          </div>
        </div>
      ) : null}

      <CommentList
        postId={postId}
        initialComments={comments}
        initialNextCursor={nextCursor}
        canReply={viewerId !== null}
      />
    </section>
  );
}
