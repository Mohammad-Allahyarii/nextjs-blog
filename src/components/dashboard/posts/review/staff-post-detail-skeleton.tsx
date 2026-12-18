import Skeleton from "@/src/components/ui/skeleton";

const METADATA_ROWS = [0, 1, 2, 3, 4, 5];
const BODY_LINES = ["w-full", "w-full", "w-5/6", "w-2/3"];

/**
 * Mirrors the staff post detail page: the header and back action, the
 * metadata card, then the cover and content card.
 */
export default function StaffPostDetailSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <Skeleton className="h-11 w-2/3 max-w-full md:h-12" />
        <Skeleton className="h-11 w-36 shrink-0" />
      </div>

      <div className="flex flex-col gap-grid">
        <div className="rounded-card border border-border bg-surface p-card shadow-card">
          <div className="grid gap-4 sm:grid-cols-2">
            {METADATA_ROWS.map((key) => (
              <div key={key} className="flex flex-col gap-0.5">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-6 w-32 max-w-full" />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-card border border-border bg-surface p-card shadow-card">
          <div className="flex flex-col gap-6">
            <Skeleton className="aspect-video w-full rounded-card" />
            <div className="flex flex-col gap-3">
              {BODY_LINES.map((width, index) => (
                <Skeleton key={index} className={`h-6 ${width}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
