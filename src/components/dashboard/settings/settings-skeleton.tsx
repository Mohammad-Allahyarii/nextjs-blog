import Skeleton from "@/src/components/ui/skeleton";

const SWITCHES = [0, 1];

/** Mirrors the settings page: the header and the form with its two switches. */
export default function SettingsSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-11 w-32 max-w-full md:h-12" />
          <Skeleton className="h-6 w-48 max-w-full" />
        </div>
      </div>

      <div className="flex flex-col gap-6 rounded-card border border-border bg-surface p-card">
        {SWITCHES.map((key) => (
          <div
            key={key}
            className="flex items-start justify-between gap-4"
          >
            <div className="flex flex-col gap-1">
              <Skeleton className="h-6 w-44 max-w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-2/3 max-w-full" />
            </div>
            <Skeleton className="h-6 w-11 shrink-0 rounded-full" />
          </div>
        ))}

        <div>
          <Skeleton className="h-11 w-36" />
        </div>
      </div>
    </div>
  );
}
