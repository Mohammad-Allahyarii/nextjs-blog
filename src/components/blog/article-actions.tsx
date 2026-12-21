import { Suspense } from "react";

import LikeButtonSlot, { LikeButtonSkeleton } from "./like-button-slot";
import PostShareActions from "./post-share-actions";

type ArticleActionsProps = {
  postId: number;
  /** Only the title is needed, for the share sheet. */
  title: string;
};

/** Like and share buttons of the article header. */
export default function ArticleActions({ postId, title }: ArticleActionsProps) {
  return (
    <div className="flex items-center gap-2">
      {/* Its own boundary: the like state reads the viewer, while the article
          around it stays in the public cache. */}
      <Suspense fallback={<LikeButtonSkeleton />}>
        <LikeButtonSlot postId={postId} />
      </Suspense>
      <PostShareActions title={title} />
    </div>
  );
}
