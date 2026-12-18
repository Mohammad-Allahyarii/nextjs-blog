import PostListSkeleton from "@/src/components/dashboard/posts/post-list-skeleton";
import PaginationSkeleton from "@/src/components/ui/pagination-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

const TABS = [0, 1, 2, 3, 4, 5];

/**
 * Mirrors the posts page content: the status strip and search row, and the
 * "new post" action only where the bottom nav is hidden.
 */
export default function PostsContentSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="no-scrollbar flex w-full max-w-full gap-1 overflow-x-auto rounded-control border border-border bg-surface-muted p-1 md:w-fit">
            {TABS.map((key) => (
              <Skeleton
                key={key}
                className="h-9 w-20 shrink-0 rounded-control"
              />
            ))}
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <div className="w-full min-w-0 md:flex-1">
              <Skeleton className="h-11 w-full" />
            </div>
            <div className="grid grid-cols-1 gap-3 md:flex md:items-end">
              <Skeleton className="h-11 w-full md:w-32" />
            </div>
          </div>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <Skeleton className="h-11 w-36" />
        </div>
      </div>

      <PostListSkeleton />
      <PaginationSkeleton />
    </div>
  );
}
