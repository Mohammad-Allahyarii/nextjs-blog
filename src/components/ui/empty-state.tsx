import type { ReactNode } from "react";
import NotebookIllustration from "@/src/components/ui/notebook-illustration";
import { cn } from "@/src/lib/utils/ui.utils";

type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  /** Heading level of the title; pages that need a heading pass "h2". */
  titleAs?: "p" | "h2";
  /** Extra content under the action, for example suggested tags. */
  children?: ReactNode;
  className?: string;
};

/**
 * Centered message for an empty list. Without an icon it shows the notebook
 * illustration; callers in compact panels can pass their own icon instead.
 */
export default function EmptyState({
  icon,
  title,
  description,
  action,
  titleAs = "p",
  children,
  className,
}: EmptyStateProps) {
  const Title = titleAs;

  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-card border border-border bg-surface px-5 py-section text-center shadow-card",
        className,
      )}
    >
      {icon !== undefined ? (
        <span className="grid size-12 place-items-center rounded-chip bg-surface-muted text-muted-foreground">
          {icon}
        </span>
      ) : (
        <NotebookIllustration />
      )}
      <Title className="text-headline-md text-foreground">{title}</Title>
      {description ? (
        <p className="max-w-prose text-body-md text-muted-foreground">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-1">{action}</div> : null}
      {children}
    </div>
  );
}
