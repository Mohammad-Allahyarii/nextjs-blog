import Skeleton from "@/src/components/ui/skeleton";

const SWITCHES = [0, 1];

/** Mirrors the settings card: two switch panels and the save button. */
export default function SettingsSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex min-w-0 flex-col gap-4 rounded-card border border-border bg-surface p-card shadow-card"
    >
      {SWITCHES.map((key) => (
        <div
          key={key}
          className="flex min-w-0 items-start justify-between gap-4 rounded-control border border-border bg-surface-notebook p-card"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Skeleton className="h-5 w-44 max-w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3 max-w-full" />
          </div>
          <Skeleton className="h-7 w-12 shrink-0 rounded-full" />
        </div>
      ))}

      <div className="flex justify-end">
        <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-36" />
      </div>
    </div>
  );
}
