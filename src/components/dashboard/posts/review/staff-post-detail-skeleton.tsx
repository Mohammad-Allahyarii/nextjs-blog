import Skeleton from "@/src/components/ui/skeleton";

const METADATA_ROWS = [0, 1, 2, 3];
const BODY_LINES = ["w-full", "w-full", "w-5/6", "w-2/3"];

/**
 * Mirrors the staff post detail page: the header and back action, the preview
 * card, the metadata card, and the review decision card.
 */
export default function StaffPostDetailSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <Skeleton className="h-11 w-2/3 max-w-full md:h-12" />
        <Skeleton className="h-control-md w-36 shrink-0 max-lg:h-control-touch" />
      </div>

      <div className="flex flex-col gap-grid">
        <div className="min-w-0 overflow-hidden rounded-card border border-border bg-surface shadow-card">
          <div className="flex flex-col gap-3 border-b border-rule-line bg-surface-notebook px-card py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-2.5">
              <Skeleton className="size-10 shrink-0 rounded-chip" />
              <div className="flex min-w-0 flex-col gap-1">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-32 max-w-full" />
              </div>
            </div>
            <Skeleton className="h-6 w-20 shrink-0 rounded-chip" />
          </div>

          <div className="flex flex-col gap-4 p-card">
            <Skeleton className="aspect-video w-full rounded-control" />
            <Skeleton className="h-16 w-full" />
            <div className="flex flex-col gap-3">
              {BODY_LINES.map((width, index) => (
                <Skeleton key={index} className={`h-6 ${width}`} />
              ))}
            </div>
            <div className="flex items-center gap-1.5 border-t border-rule-line pt-3">
              <Skeleton className="h-4 w-12 shrink-0" />
              <Skeleton className="h-5 w-16 rounded-chip" />
              <Skeleton className="h-5 w-16 rounded-chip" />
            </div>
          </div>
        </div>

        <div className="rounded-card border border-border bg-surface p-card-compact shadow-card">
          <div className="grid gap-4 sm:grid-cols-2">
            {METADATA_ROWS.map((key) => (
              <div key={key} className="flex flex-col gap-0.5">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-5 w-32 max-w-full" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-card border border-border bg-surface-notebook p-card">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4 w-20" />
          </div>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Skeleton className="h-control-md w-full max-lg:h-control-touch sm:w-32" />
            <Skeleton className="h-control-md w-full max-lg:h-control-touch sm:w-28" />
          </div>
        </div>
      </div>
    </div>
  );
}
