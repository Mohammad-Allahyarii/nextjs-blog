import PostListSkeleton from "@/src/components/dashboard/posts/post-list-skeleton";
import PaginationSkeleton from "@/src/components/ui/pagination-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

const TABS = [0, 1, 2, 3, 4, 5];

/**
 * Mirrors the posts page content: the status strip and search row, the list,
 * the pagination footer, and the "new post" action only where the bottom nav
 * is hidden.
 */
export default function PostsContentSkeleton() {
  return (
    <div
      aria-busy="true"
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
    >
      <div className="border-b border-border px-card">
        <div className="no-scrollbar flex w-full max-w-full gap-6 overflow-x-auto md:w-fit">
          {TABS.map((key) => (
            <Skeleton key={key} className="h-control-touch w-16 shrink-0 rounded-none" />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-border bg-surface-notebook px-card py-3 md:flex-row md:items-end md:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-end">
          <div className="w-full min-w-0 md:flex-1">
            <Skeleton className="h-control-md w-full max-lg:h-control-touch" />
          </div>
          <div className="grid grid-cols-1 gap-3 md:flex md:items-end">
            <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-32" />
          </div>
        </div>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Skeleton className="h-control-md w-36 max-lg:h-control-touch" />
        </div>
      </div>

      <PostListSkeleton />

      <div className="border-t border-border px-card py-4">
        <PaginationSkeleton />
      </div>
    </div>
  );
}
