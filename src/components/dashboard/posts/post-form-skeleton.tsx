import Skeleton from "@/src/components/ui/skeleton";

const ACTION_BUTTONS = [0, 1];
const PUBLICATION_FIELDS = [0, 1, 2];

/**
 * Mirrors PostForm: the action bar, the editor card and the sticky sidebar
 * cards with their real padding and gap classes.
 */
export default function PostFormSkeleton() {
  return (
    <div aria-busy="true" className="flex w-full flex-col gap-grid">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-surface p-3">
        <Skeleton className="h-6 w-40 max-w-full" />
        <div className="flex shrink-0 items-center gap-2">
          {ACTION_BUTTONS.map((key) => (
            <Skeleton key={key} className="h-11 w-28" />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-grid lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="flex flex-col gap-grid rounded-card border border-border bg-surface p-card shadow-card md:p-featured">
          <Skeleton className="h-11 w-2/3 max-w-full md:h-12" />

          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-6 w-24" />
            <div className="flex items-start gap-2">
              <Skeleton className="h-11 w-24 shrink-0" />
              <Skeleton className="h-11 min-w-0 flex-1" />
            </div>
            <Skeleton className="h-6 w-2/3 max-w-full" />
          </div>

          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="aspect-video w-full rounded-card" />
          </div>

          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-10 w-full md:h-11" />
            <Skeleton className="h-120 w-full rounded-card" />
          </div>
        </div>

        <div className="flex flex-col gap-grid lg:sticky lg:top-18">
          <div className="rounded-card border border-border bg-surface p-card shadow-card">
            <div className="mb-4 flex flex-col gap-2">
              <Skeleton className="h-7 w-32" />
            </div>
            <div className="flex flex-col gap-4">
              {PUBLICATION_FIELDS.map((key) => (
                <div key={key} className="flex flex-col gap-1.5">
                  <Skeleton className="h-6 w-24" />
                  <Skeleton className="h-11 w-full" />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-card shadow-card">
            <div className="mb-4 flex flex-col gap-2">
              <Skeleton className="h-7 w-40 max-w-full" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-6 w-2/3 max-w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
