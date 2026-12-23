import ModerationCommentsSkeleton from "@/src/components/dashboard/comments/moderation/moderation-comments-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-5 w-64 max-w-full" />
      </div>

      <ModerationCommentsSkeleton />
    </div>
  );
}
