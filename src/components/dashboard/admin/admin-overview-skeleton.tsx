import type { ReactNode } from "react";

import { cardVariants } from "@/src/components/ui/card";
import Skeleton from "@/src/components/ui/skeleton";
import { cn } from "@/src/lib/utils/ui.utils";

const STAT_CARD_CLASS = cn(
  cardVariants({ padding: "compact" }),
  "flex flex-col gap-2",
);

function StatCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn(STAT_CARD_CLASS, className)}>
      <div className="flex items-start justify-between gap-2">
        <Skeleton className="h-5 w-24 max-w-full" />
        <Skeleton className="size-5 shrink-0 rounded-chip" />
      </div>
      <Skeleton className="h-9 w-16" />
    </div>
  );
}

function PanelSkeleton({ children }: { children: ReactNode }) {
  return (
    <div
      className={cn(
        cardVariants({ padding: "compact" }),
        "flex flex-col gap-4",
      )}
    >
      <Skeleton className="h-6 w-24" />
      {children}
    </div>
  );
}

function StatGridSkeleton({
  count,
  className,
  lastCardClassName,
}: {
  count: number;
  className: string;
  lastCardClassName?: string;
}) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, index) => (
        <StatCardSkeleton
          key={index}
          className={index === count - 1 ? lastCardClassName : undefined}
        />
      ))}
    </div>
  );
}

/** Mirrors the staff overview: four permission-gated blocks in panel cards. */
export default function AdminOverviewSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-section-dashboard">
      <PanelSkeleton>
        <StatGridSkeleton
          count={6}
          className="grid grid-cols-2 gap-grid-dashboard md:grid-cols-3"
        />
      </PanelSkeleton>

      <PanelSkeleton>
        <StatGridSkeleton
          count={5}
          className="grid grid-cols-2 gap-grid-dashboard md:grid-cols-3"
          lastCardClassName="col-span-2"
        />
      </PanelSkeleton>

      <div className="flex flex-col gap-grid-dashboard">
        <PanelSkeleton>
          <StatGridSkeleton
            count={4}
            className="grid grid-cols-2 gap-grid-dashboard lg:grid-cols-4"
          />
        </PanelSkeleton>
        <Skeleton className="h-56 w-full rounded-card" />
      </div>

      <PanelSkeleton>
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-6 w-full" />
          ))}
        </div>
      </PanelSkeleton>
    </div>
  );
}
