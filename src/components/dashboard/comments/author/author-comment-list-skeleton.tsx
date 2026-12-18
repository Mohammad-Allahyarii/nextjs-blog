import Skeleton from "@/src/components/ui/skeleton";

const LIST_ITEMS = [0, 1, 2];

/** Mirrors AuthorCommentList: one card per comment on the author's posts. */
export default function AuthorCommentListSkeleton() {
  return (
    <ul aria-hidden="true" className="flex flex-col gap-3">
      {LIST_ITEMS.map((key) => (
        <li key={key}>
          <article className="rounded-card border border-border bg-surface p-card shadow-card">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-5 w-20" />
              </div>
              <Skeleton className="h-6 w-2/3" />
              <div className="flex flex-col gap-1">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-5/6" />
                <Skeleton className="h-6 w-1/2" />
              </div>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
