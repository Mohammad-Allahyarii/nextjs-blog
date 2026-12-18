import PostListSkeleton from "@/src/components/dashboard/posts/post-list-skeleton";
import PaginationSkeleton from "@/src/components/ui/pagination-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

/**
 * Mirrors the posts page content. The status select spans the full width on
 * mobile and the "new post" action only shows where the bottom nav is hidden.
 */
export default function PostsContentSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="w-full md:max-w-sm">
            <Skeleton className="h-11 w-full" />
          </div>
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <div className="w-full md:w-44">
              <Skeleton className="h-11 w-full" />
            </div>
            <Skeleton className="h-11 w-full md:w-32" />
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
