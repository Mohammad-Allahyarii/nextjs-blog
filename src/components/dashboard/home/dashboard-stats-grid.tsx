import OverviewStatCard from "@/src/components/dashboard/overview/overview-stat-card";
import type { IconName } from "@/src/components/icons/icon";
import type { StatTone } from "@/src/components/dashboard/overview/overview-stat-card";
import type { DashboardStats } from "@/src/lib/types/dashboard-home.types";
import { cn } from "@/src/lib/utils/ui.utils";

type DashboardStatsGridProps = {
  stats: DashboardStats;
  className?: string;
};

const CARDS: readonly {
  key: keyof Pick<DashboardStats, "published" | "pending" | "draft" | "likes">;
  label: string;
  icon: IconName;
  tone: StatTone;
}[] = [
  {
    key: "published",
    label: "منتشرشده",
    icon: "article",
    tone: "success",
  },
  {
    key: "pending",
    label: "در انتظار بررسی",
    icon: "rule",
    tone: "warning",
  },
  {
    key: "draft",
    label: "پیش‌نویس",
    icon: "edit_note",
    tone: "neutral",
  },
  {
    key: "likes",
    label: "مجموع لایک‌ها",
    icon: "star",
    tone: "neutral",
  },
];

/** The four numbers of the home page: two columns on mobile, four on desktop. */
export default function DashboardStatsGrid({
  stats,
  className,
}: DashboardStatsGridProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-grid-dashboard lg:grid-cols-4",
        className,
      )}
    >
      {CARDS.map((card) => (
        <OverviewStatCard
          key={card.key}
          label={card.label}
          value={stats[card.key]}
          icon={card.icon}
          tone={card.tone}
        />
      ))}
    </div>
  );
}
