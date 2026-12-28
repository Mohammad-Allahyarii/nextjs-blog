import type { ReactNode } from "react";

import Skeleton from "@/src/components/ui/skeleton";

const FIELDS = [0, 1];
const ACCOUNT_ROWS = [0, 1, 2];

function CardSkeleton({ children }: { children: ReactNode }) {
  return (
    <section className="flex w-full min-w-0 flex-col gap-4 rounded-card border border-border bg-surface p-card shadow-card">
      <div className="flex min-w-0 flex-col gap-1 border-b border-rule-line pb-3">
        <Skeleton className="h-6 w-32 max-w-full" />
        <Skeleton className="h-4 w-2/3 max-w-full" />
      </div>
      {children}
    </section>
  );
}

/**
 * Mirrors the profile settings layout: the sticky identity card on one side,
 * then the avatar, name and account cards on the other.
 */
export default function ProfileSettingsSkeleton() {
  return (
    <div
      aria-busy="true"
      className="grid min-w-0 grid-cols-1 items-start gap-grid lg:grid-cols-3"
    >
      <div className="min-w-0 lg:sticky lg:top-20 lg:col-span-1">
        <section className="rounded-card border border-border bg-surface shadow-card">
          <div className="h-24 rounded-t-card border-b border-border bg-surface-notebook" />
          <div className="flex min-w-0 flex-col gap-4 p-card">
            <Skeleton className="-mt-16 size-24 min-h-24 min-w-24 shrink-0 rounded-chip border-2 border-surface" />
            <div className="flex min-w-0 flex-col gap-2">
              <Skeleton className="h-7 w-40 max-w-full" />
              <div className="flex min-w-0 items-center gap-2">
                <Skeleton className="h-6 w-16 shrink-0 rounded-chip" />
                <Skeleton className="h-4 w-40 max-w-full" />
              </div>
            </div>
            <div className="min-w-0 border-t border-rule-line pt-4">
              <div className="flex min-w-0 flex-col gap-2">
                <Skeleton className="h-4 w-28 max-w-full" />
                <div className="flex min-w-0 items-center gap-2.5 rounded-control border border-rule-line bg-surface-notebook px-3 py-2">
                  <Skeleton className="size-8 shrink-0 rounded-chip" />
                  <Skeleton className="h-4 w-32 max-w-full" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="flex min-w-0 flex-col gap-grid lg:col-span-2">
        <CardSkeleton>
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-col items-center justify-center gap-2 rounded-control border border-dashed border-border bg-surface-notebook px-4 py-6">
              <Skeleton className="size-11 rounded-chip" />
              <Skeleton className="h-5 w-56 max-w-full" />
            </div>
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>
        </CardSkeleton>

        <CardSkeleton>
          <div className="flex min-w-0 flex-col gap-4">
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              {FIELDS.map((key) => (
                <div key={key} className="flex min-w-0 flex-col gap-1.5">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-control-md w-full max-lg:h-control-touch" />
                </div>
              ))}
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-rule-line pt-4 sm:flex-row sm:items-center sm:justify-end">
              <Skeleton className="h-control-md w-full max-lg:h-control-touch sm:w-28" />
              <Skeleton className="h-control-md w-full max-lg:h-control-touch sm:w-32" />
            </div>
          </div>
        </CardSkeleton>

        <CardSkeleton>
          <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-3">
            {ACCOUNT_ROWS.map((key) => (
              <div key={key} className="flex min-w-0 flex-col gap-1">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-5 w-32 max-w-full" />
              </div>
            ))}
          </div>
        </CardSkeleton>
      </div>
    </div>
  );
}
