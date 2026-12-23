import Link from "next/link";

import Icon, { type IconName } from "@/src/components/icons/icon";
import { cn } from "@/src/lib/utils/ui.utils";

const countFormatter = new Intl.NumberFormat("fa-IR");

export type StatTone = "neutral" | "success" | "warning" | "danger";

const ICON_TONE_CLASSES: Record<StatTone, string> = {
  neutral: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

type OverviewStatCardProps = {
  label: string;
  value: number;
  icon: IconName;
  /** Semantic color of the icon; status cards use success/warning/danger. */
  tone?: StatTone;
  /** Makes the whole card a link to this address. */
  href?: string;
  /** Small action hint shown when the card links to a queue. */
  linkLabel?: string;
  className?: string;
};

const CARD_CLASS =
  "flex flex-col gap-2 rounded-card border border-border bg-surface p-card shadow-card";

/** Stat tile shared by the author home and the staff overview cards. */
export default function OverviewStatCard({
  label,
  value,
  icon,
  tone = "neutral",
  href,
  linkLabel,
  className,
}: OverviewStatCardProps) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 text-label-md text-muted-foreground">{label}</p>
        <Icon
          name={icon}
          className={cn("size-5 shrink-0", ICON_TONE_CLASSES[tone])}
        />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <p className="text-headline-lg text-foreground tabular-nums">
          {countFormatter.format(value)}
        </p>
        {linkLabel !== undefined ? (
          <span className="text-label-md text-primary group-hover:underline">
            {linkLabel}
          </span>
        ) : null}
      </div>
    </>
  );

  if (href === undefined) {
    return <div className={cn(CARD_CLASS, className)}>{body}</div>;
  }

  return (
    <Link
      href={href}
      className={cn(
        CARD_CLASS,
        "focus-ring motion-fast group hover:border-border-strong hover:shadow-card-hover",
        className,
      )}
    >
      {body}
    </Link>
  );
}
