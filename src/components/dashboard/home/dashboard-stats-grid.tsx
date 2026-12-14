import type { DashboardStats } from "@/src/lib/types/dashboard-home.types";
import { cn } from "@/src/lib/utils/ui.utils";

const countFormatter = new Intl.NumberFormat("fa-IR");

const CARD_CLASS =
  "rounded-card border border-border bg-surface p-card shadow-card";

type DashboardStatsGridProps = {
  stats: DashboardStats;
  className?: string;
};

/**
 * The four numbers of the home page. A definition list keeps each number tied
 * to its label for a screen reader, without a heading the design does not have.
 */
export default function DashboardStatsGrid({
  stats,
  className,
}: DashboardStatsGridProps) {
  const cards = [
    { label: "منتشرشده", value: stats.published },
    { label: "در انتظار بررسی", value: stats.pending },
    { label: "پیش‌نویس", value: stats.draft },
    { label: "مجموع لایک‌ها", value: stats.likes },
  ];

  return (
    <dl className={cn("grid grid-cols-2 gap-grid lg:grid-cols-4", className)}>
      {cards.map((card) => (
        <div key={card.label} className={cn(CARD_CLASS, "flex flex-col gap-1")}>
          <dt className="text-label text-muted-foreground">{card.label}</dt>
          <dd className="text-headline-lg text-foreground">
            {countFormatter.format(card.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
