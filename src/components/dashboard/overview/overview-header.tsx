import type { ReactNode } from "react";

import Badge from "@/src/components/ui/badge";

type OverviewHeaderProps = {
  title: string;
  description?: string;
  /** Role chip shown on mobile, e.g. «تحریریه». */
  chipLabel?: string;
  dateLabel: string;
  dateTime: string;
  /** Page-level actions shown from lg up, where the bottom nav is hidden. */
  actions?: ReactNode;
};

/**
 * Greeting row shared by the author home and the staff overview: the heading
 * and description sit at the inline start, and the Solar Hijri date sits at the
 * inline end on desktop and above the heading on mobile.
 */
export default function OverviewHeader({
  title,
  description,
  chipLabel,
  dateLabel,
  dateTime,
  actions,
}: OverviewHeaderProps) {
  return (
    <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex items-center justify-between gap-2 lg:hidden">
          {chipLabel !== undefined ? (
            <Badge variant="info">{chipLabel}</Badge>
          ) : (
            <span />
          )}
          <time
            dateTime={dateTime}
            className="text-label-md text-subtle-foreground tabular-nums"
          >
            {dateLabel}
          </time>
        </div>
        <h1 className="text-headline-lg text-foreground">{title}</h1>
        {description !== undefined ? (
          <p className="text-body-md text-muted-foreground">{description}</p>
        ) : null}
      </div>

      <div className="hidden shrink-0 items-center gap-3 lg:flex">
        <time
          dateTime={dateTime}
          className="text-label-md text-subtle-foreground tabular-nums"
        >
          {dateLabel}
        </time>
        {actions}
      </div>
    </header>
  );
}
