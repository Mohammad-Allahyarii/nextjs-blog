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
 * Segmented status strip. It only renders the links it is given; the caller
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
        "no-scrollbar flex w-full max-w-full gap-1 overflow-x-auto rounded-control border border-border bg-surface-muted p-1 md:w-fit",
        className,
      )}
    >
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={cn(
            "focus-ring inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-3 text-body-sm motion-fast",
            item.active
              ? "bg-primary-soft font-medium text-primary-soft-foreground"
              : "text-muted-foreground hover:bg-surface hover:text-foreground",
          )}
        >
          {item.label}
          {typeof item.count === "number" ? (
            <span className="text-label text-muted-foreground">
              {toPersianDigits(String(item.count))}
            </span>
          ) : null}
        </Link>
      ))}
    </nav>
  );
}
