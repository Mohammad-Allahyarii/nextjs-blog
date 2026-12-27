import { connection } from "next/server";

import { ButtonLink } from "@/src/components/common/Button";
import LockIcon from "@/src/components/icons/lock-icon";
import Skeleton from "@/src/components/ui/skeleton";
import { getSession } from "@/src/lib/dal";
import { getPostComments } from "@/src/lib/db/comments";
import CommentList from "./comment-list";

const SECTION_TITLE = "دیدگاه‌ها";
const SECTION_SUBTITLE = "فضایی برای تبادل اندیشه و نقد منصفانه";
const GUEST_TITLE = "برای ثبت دیدگاه وارد شوید";
const GUEST_MESSAGE = "برای نوشتن دیدگاه ابتدا وارد حساب کاربری شوید.";
const AUTH_LINK_LABEL = "ورود به حساب";

type CommentSectionProps = {
  postId: number;
};

const SKELETON_COMMENTS = [0, 1];

export function CommentSectionSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex w-full max-w-reading flex-col gap-6 border-t border-border pt-6"
    >
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="hidden h-6 w-48 sm:block" />
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-card border border-border bg-surface p-card shadow-card">
          <div className="flex flex-col gap-3">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-32 w-full rounded-control" />
            <div>
              <Skeleton className="h-control-md w-28 max-lg:h-control-touch" />
            </div>
          </div>
        </div>

        <ul className="flex list-none flex-col gap-4">
          {SKELETON_COMMENTS.map((key) => (
            <li key={key}>
              <article className="flex flex-col gap-3 rounded-card border border-border bg-surface p-card shadow-card">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-chip" />
                  <div className="flex flex-col">
                    <Skeleton className="h-6 w-24" />
                    <Skeleton className="h-5 w-20" />
                  </div>
                </div>
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-2/3" />
                <Skeleton className="h-9 w-16" />
              </article>
            </li>
          ))}
        </ul>
      </div>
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
      className="mx-auto flex w-full max-w-reading scroll-mt-24 flex-col gap-6 border-t border-border pt-6 md:gap-8"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-headline-md text-foreground md:text-headline-lg">
          {SECTION_TITLE}
        </h2>
        <p className="hidden text-body-sm text-muted-foreground sm:block">
          {SECTION_SUBTITLE}
        </p>
        {/* TODO(logic): approved comment count in the section title */}
      </div>

      {/* The signed-in composer lives in the list, so a new root comment can be
          patched into the list without re-reading the page. */}
      {viewerId === null ? (
        <div className="flex flex-col gap-4 rounded-card border border-border bg-surface-notebook p-card sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 sm:items-center">
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-chip border border-border bg-surface-muted text-muted-foreground"
            >
              <LockIcon className="size-5" />
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-title-md text-foreground">{GUEST_TITLE}</p>
              <p className="text-body-sm text-muted-foreground">
                {GUEST_MESSAGE}
              </p>
            </div>
          </div>
          <ButtonLink
            href="/auth"
            variant="primary"
            size="md"
            className="w-full shrink-0 sm:w-auto"
          >
            {AUTH_LINK_LABEL}
          </ButtonLink>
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
