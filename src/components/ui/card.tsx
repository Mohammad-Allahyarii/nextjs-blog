import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils/ui.utils";

export type CardVariant = "default" | "elevated" | "interactive";

const variantStyles: Record<CardVariant, string> = {
  default: "rounded-card border border-border bg-surface p-card shadow-card",
  elevated: "rounded-card border border-border bg-surface p-card shadow-card-hover",
  interactive:
    "rounded-card border border-border bg-surface p-card shadow-card motion-lift hover:-translate-y-1 hover:border-border-strong hover:shadow-card-hover motion-reduce:hover:translate-y-0",
};

type CardProps = {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  variant?: CardVariant;
  className?: string;
};

export default function Card({
  title,
  description,
  actions,
  children,
  variant = "default",
  className,
}: CardProps) {
  const hasHeader = Boolean(title || description || actions);

  return (
    <section className={cn(variantStyles[variant], className)}>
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
