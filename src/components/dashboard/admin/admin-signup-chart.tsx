import {
  getSignupBarHeights,
  MAX_BAR_HEIGHT,
} from "@/src/lib/utils/admin-overview-chart";
import { formatDate } from "@/src/lib/utils/format-date";
import { cn } from "@/src/lib/utils/ui.utils";
import type { DailySignupPoint } from "@/src/lib/types/admin-overview.types";

const countFormatter = new Intl.NumberFormat("fa-IR");

type AdminSignupChartProps = {
  /** The last 30 Tehran days, oldest first. */
  points: readonly DailySignupPoint[];
  className?: string;
};

export default function AdminSignupChart({
  points,
  className,
}: AdminSignupChartProps) {
  // There is nothing to draw without a day, and the first and last labels
  // below would be undefined.
  if (points.length === 0) return null;

  const heights = getSignupBarHeights(points);
  const first = points[0];
  const last = points[points.length - 1];
  const total = points.reduce((sum, point) => sum + point.count, 0);

  return (
    <figure
      className={cn(
        "flex flex-col gap-3 rounded-card border border-border bg-surface p-card-compact shadow-card",
        className,
      )}
    >
      <figcaption className="flex flex-col gap-1">
        <span className="text-body-sm font-medium text-foreground">
          ثبت‌نام روزانه
        </span>
        <span className="text-label-sm text-muted-foreground">
          {formatDate(first.day)} تا {formatDate(last.day)} — مجموع{" "}
          {countFormatter.format(total)}
        </span>
      </figcaption>

      {/* The page is RTL, so the oldest point (first in the list) is drawn on
          the right and today on the left without reversing the data. */}
      <div aria-hidden="true" className="flex h-40 items-end gap-1">
        {points.map((point, index) => (
          <div
            key={point.day}
            title={`${formatDate(point.day)} — ${countFormatter.format(point.count)}`}
            className="min-w-0 flex-1 rounded-t-control bg-primary-soft"
            style={{ height: `${heights[index]}%` }}
          />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-2 text-label-sm text-muted-foreground"
      >
        <span>{formatDate(first.day)}</span>
        <span>{formatDate(last.day)}</span>
      </div>

      <table className="sr-only">
        <caption>ثبت‌نام روزانه در ۳۰ روز گذشته</caption>
        <thead>
          <tr>
            <th scope="col">روز</th>
            <th scope="col">تعداد</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.day}>
              <th scope="row">{formatDate(point.day)}</th>
              <td>{countFormatter.format(point.count)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

// Kept in sync with the test that checks the tallest bar reaches 100%.
export const SIGNUP_CHART_MAX_HEIGHT = MAX_BAR_HEIGHT;
