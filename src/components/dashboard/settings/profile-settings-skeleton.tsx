import type { ReactNode } from "react";

import Skeleton from "@/src/components/ui/skeleton";

const FIELDS = [0, 1];
const AVATAR_BUTTONS = [0, 1];

function SettingsCardSkeleton({ children }: { children: ReactNode }) {
  return (
    <section className="flex w-full flex-col gap-4 rounded-card border border-border bg-surface p-card">
      <div className="flex flex-col gap-1 text-start">
        <Skeleton className="h-7 w-32 max-w-full" />
        <div className="flex flex-col gap-1">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-2/3" />
        </div>
      </div>
      {children}
    </section>
  );
}

/**
 * Mirrors the profile settings content: the avatar card with its file field
 * and actions, then the display name card with its two fields and button.
 */
export default function ProfileSettingsSkeleton() {
  return (
    <div
      aria-busy="true"
      className="flex min-w-full max-w-reading flex-col gap-grid"
    >
      <SettingsCardSkeleton>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col items-start gap-2">
            <Skeleton className="size-20 min-h-20 min-w-20 shrink-0 rounded-chip" />
          </div>

          <div className="flex flex-col gap-3">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-6 w-3/4 max-w-full" />
            <div className="flex flex-wrap items-center gap-2">
              {AVATAR_BUTTONS.map((key) => (
                <Skeleton key={key} className="h-11 w-32" />
              ))}
            </div>
          </div>
        </div>
      </SettingsCardSkeleton>

      <SettingsCardSkeleton>
        <div className="flex flex-col gap-4">
          {FIELDS.map((key) => (
            <div key={key} className="flex flex-col gap-1.5">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-11 w-full" />
            </div>
          ))}
          <div className="flex flex-row-reverse">
            <Skeleton className="h-11 w-28" />
          </div>
        </div>
      </SettingsCardSkeleton>
    </div>
  );
}
