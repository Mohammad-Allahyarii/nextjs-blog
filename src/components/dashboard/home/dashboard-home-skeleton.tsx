import Skeleton from "@/src/components/ui/skeleton";
import { cn } from "@/src/lib/utils/ui.utils";

const STAT_CARDS = [0, 1, 2, 3];
const STAT_CARD_CLASS =
  "flex flex-col gap-2 rounded-card border border-border bg-surface p-card-compact shadow-card";

function StatCardSkeleton() {
  return (
    <div className={STAT_CARD_CLASS}>
      <div className="flex items-start justify-between gap-2">
        <Skeleton className="h-5 w-24 max-w-full" />
        <Skeleton className="size-5 shrink-0 rounded-chip" />
      </div>
      <Skeleton className="h-9 w-16" />
    </div>
  );
}

function PanelSkeleton({
  rows,
  itemClassName,
}: {
  rows: number;
  itemClassName?: string;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-card-compact shadow-card">
      <div className="flex items-center justify-between gap-2">
        <Skeleton className="h-6 w-40 max-w-full" />
        <Skeleton className="h-5 w-20" />
      </div>
      <ul className="flex flex-col divide-y divide-border">
        {Array.from({ length: rows }).map((_, index) => (
          <li
            key={index}
            className={cn(
              "flex flex-col gap-2 py-3 first:pt-0 last:pb-0",
              itemClassName,
            )}
          >
            <Skeleton className="h-6 w-3/4 max-w-full" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-16 rounded-chip" />
              <Skeleton className="h-5 w-24" />
              <Skeleton className="ms-auto h-5 w-12" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Mirrors the dashboard home: header, stats grid, lists and recent sections. */
export default function DashboardHomeSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center justify-between gap-2 lg:hidden">
            <span />
            <Skeleton className="h-5 w-32" />
          </div>
          <Skeleton className="h-9 w-48 max-w-full" />
        </div>
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-control-md w-32" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-grid-dashboard lg:grid-cols-4">
        {STAT_CARDS.map((key) => (
          <StatCardSkeleton key={key} />
        ))}
      </div>

      <PanelSkeleton rows={2} />

      <div className="grid gap-grid-dashboard lg:grid-cols-2">
        <PanelSkeleton rows={5} />
        <PanelSkeleton rows={5} />
      </div>
    </div>
  );
}
