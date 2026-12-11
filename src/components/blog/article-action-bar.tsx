import { Suspense } from "react";

import Icon from "@/src/components/icons/icon";
import LikeButtonSlot, { LikeButtonSkeleton } from "./like-button-slot";

const COMMENTS_LABEL = "دیدگاه‌ها";
const COPY_LINK_LABEL = "کپی پیوند";
const SHARE_LABEL = "اشتراک‌گذاری";
const BOOKMARK_LABEL = "نشان کردن";

// Shared quiet look: a flat chip that only changes on hover, so the row never
// competes with the one primary-coloured element on the page.
const barButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-control bg-background px-2.5 text-body-sm text-foreground motion-fast hover:bg-surface-muted focus-ring sm:h-9 sm:px-3.5";

type ArticleActionBarProps = {
  postId: number;
};

export default function ArticleActionBar({ postId }: ArticleActionBarProps) {
  return (
    <div className="mx-auto flex w-full max-w-reading items-center justify-between gap-2 rounded-card bg-surface px-3 py-2 shadow-card sm:gap-3 sm:px-6 sm:py-4">
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Its own boundary: the like state reads the viewer, while the article
            around it stays in the public cache. */}
        <Suspense fallback={<LikeButtonSkeleton />}>
          <LikeButtonSlot postId={postId} />
        </Suspense>

        <a
          href="#comments"
          aria-label={COMMENTS_LABEL}
          title={COMMENTS_LABEL}
          className={barButton}
        >
          <Icon name="chat_bubble" className="size-5" />
          <span className="hidden sm:inline">{COMMENTS_LABEL}</span>
        </a>

        {/* TODO(logic): bookmark action */}
        <button
          type="button"
          aria-label={BOOKMARK_LABEL}
          title={BOOKMARK_LABEL}
          className={`${barButton} size-11 sm:hidden`}
        >
          <Icon name="bookmark" className="size-5" />
        </button>
      </div>

      <div className="flex items-center gap-2">
        {/* TODO(logic): copy the article link to the clipboard and show a status message */}
        <button
          type="button"
          title="کپی پیوند مقاله"
          className={`${barButton} hidden text-muted-foreground hover:text-foreground sm:inline-flex`}
        >
          <Icon name="link" className="size-5" />
          {COPY_LINK_LABEL}
        </button>

        {/* TODO(logic): share with the Web Share API and fall back to the copy-link flow */}
        <button
          type="button"
          aria-label={SHARE_LABEL}
          title={SHARE_LABEL}
          className={`${barButton} size-11 px-0 text-muted-foreground hover:text-foreground sm:size-9`}
        >
          <Icon name="share" className="size-5" />
        </button>
      </div>
    </div>
  );
}
