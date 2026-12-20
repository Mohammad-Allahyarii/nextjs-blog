"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { cn } from "@/src/lib/utils/ui.utils";

export type StatusTabItem = {
  key: string;
  label: string;
  href: string;
  active: boolean;
  count?: number;
};

type StatusTabsProps = {
  ariaLabel: string;
  items: readonly StatusTabItem[];
  className?: string;
};

/**
 * Underline status strip. It only renders the links it is given; the caller
 * builds every href. On small screens the strip scrolls sideways and keeps the
 * active tab in view.
 */
export default function StatusTabs({
  ariaLabel,
  items,
  className,
}: StatusTabsProps) {
  const navRef = useRef<HTMLElement>(null);
  const activeKey = items.find((item) => item.active)?.key;

  useEffect(() => {
    const active = navRef.current?.querySelector<HTMLElement>(
      '[aria-current="page"]',
    );
    if (!active) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    active.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeKey]);

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      className={cn(
        "no-scrollbar flex w-full max-w-full gap-6 overflow-x-auto border-b border-border md:w-fit",
        className,
      )}
    >
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={cn(
            "focus-ring inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-1 text-label-md motion-fast",
            item.active
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:border-border-strong hover:text-foreground",
          )}
        >
          {item.label}
          {typeof item.count === "number" ? (
            <span
              className={cn(
                "inline-flex min-w-6 items-center justify-center rounded-chip px-2 py-0.5 text-label-sm tabular-nums",
                item.active
                  ? "bg-primary-soft text-primary-soft-foreground"
                  : "bg-surface-muted text-subtle-foreground",
              )}
            >
              {toPersianDigits(String(item.count))}
            </span>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}
