import type { ReactNode } from "react";

import Skeleton from "@/src/components/ui/skeleton";

const STAT_CARDS = [0, 1, 2, 3];
const LIST_ROWS = [0, 1, 2, 3, 4];

function RecentSection({ children }: { children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Skeleton className="h-7 w-40 max-w-full" />
        <Skeleton className="h-5 w-24" />
      </div>
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-card border border-border bg-surface shadow-card">
        {children}
      </ul>
    </section>
  );
}

function RecentPostsSkeleton() {
  return (
    <RecentSection>
      {LIST_ROWS.map((key) => (
        <li key={key} className="flex flex-col gap-2 p-card">
          <Skeleton className="h-6 w-3/4" />
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-6 w-16 rounded-chip" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="ms-auto h-5 w-12" />
          </div>
        </li>
      ))}
    </RecentSection>
  );
}

function RecentCommentsSkeleton() {
  return (
    <RecentSection>
      {LIST_ROWS.map((key) => (
        <li key={key} className="flex flex-col gap-1 p-card">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="mt-1 h-5 w-1/2" />
        </li>
      ))}
    </RecentSection>
  );
}

function RejectedPostsSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-7 w-28" />
      <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <div className="flex flex-col gap-2 p-card">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-5 w-12 shrink-0" />
          </div>
          <Skeleton className="h-5 w-1/2" />
        </div>
      </div>
    </div>
  );
}

/** Mirrors the dashboard home: header, stats grid, lists and recent sections. */
export default function DashboardHomeSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex flex-col gap-section-dashboard"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <Skeleton className="h-11 w-48 max-w-full md:h-12" />
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Skeleton className="h-11 w-32" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-grid lg:grid-cols-4">
        {STAT_CARDS.map((key) => (
          <div
            key={key}
            className="flex flex-col gap-1 rounded-card border border-border bg-surface p-card shadow-card"
          >
            <Skeleton className="h-5 w-20 max-w-full" />
            <Skeleton className="h-10 w-16" />
          </div>
        ))}
      </div>

      <RejectedPostsSkeleton />

      <div className="grid gap-grid lg:grid-cols-2">
        <RecentPostsSkeleton />
        <RecentCommentsSkeleton />
      </div>
    </div>
  );
}
