import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils/ui.utils";

export type CardVariant = "default" | "elevated" | "interactive";
export type CardPadding = "default" | "compact";

const variantStyles: Record<CardVariant, string> = {
  default: "rounded-card border border-border bg-surface shadow-card",
  elevated: "rounded-card border border-border bg-surface shadow-card-hover",
  interactive:
    "rounded-card border border-border bg-surface shadow-card motion-lift hover:-translate-y-1 hover:border-border-strong hover:shadow-card-hover motion-reduce:hover:translate-y-0",
};

const paddingStyles: Record<CardPadding, string> = {
  default: "p-card",
  compact: "p-card-compact",
};

/**
 * Shared card surface classes. `Card` uses this and card-shaped components
 * that cannot render a section reuse it, so radius, border, padding, shadow
 * and hover stay in one place. Only clickable cards use hover lift.
 */
export function cardVariants({
  variant = "default",
  padding = "default",
}: {
  variant?: CardVariant;
  padding?: CardPadding;
} = {}): string {
  return cn(variantStyles[variant], paddingStyles[padding]);
}

type CardProps = {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  variant?: CardVariant;
  padding?: CardPadding;
  className?: string;
};

export default function Card({
  title,
  description,
  actions,
  children,
  variant = "default",
  padding = "default",
  className,
}: CardProps) {
  const hasHeader = Boolean(title || description || actions);

  return (
    <section className={cn(cardVariants({ variant, padding }), className)}>
      {hasHeader ? (
        <header className="mb-4 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
          <div className="flex flex-col gap-1 text-start">
            {title ? (
              <h2 className="text-title-lg text-foreground">{title}</h2>
            ) : null}
            {description ? (
              <p className="text-body-md text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {actions ? (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          ) : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}
