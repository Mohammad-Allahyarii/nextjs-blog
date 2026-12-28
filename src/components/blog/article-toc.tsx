"use client";

import { useEffect, useId, useState } from "react";

import ChevronIcon from "@/src/components/icons/chevron-icon";
import OrderedListIcon from "@/src/components/icons/ordered-list-icon";
import type { ArticleTocItem } from "@/src/lib/utils/article-toc.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const TOC_TITLE = "فهرست مطالب";
const ACTIVE_OFFSET_PX = 140;

type ArticleTocProps = {
  headings: readonly ArticleTocItem[];
};

/**
 * Table of contents of the article. On mobile it is a collapsible bar above
 * the body; from lg it is a sticky card on the inline-end side. The active
 * link follows the heading nearest to the top of the viewport.
 */
export default function ArticleToc({ headings }: ArticleTocProps) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");
  const firstId = headings[0]?.id ?? "";
  const headingsKey = headings.map((item) => item.id).join("\n");

  useEffect(() => {
    if (headingsKey === "") return;

    const ids = headingsKey.split("\n");
    let frame = 0;

    function update() {
      frame = 0;
      let current = ids[0] ?? "";

      for (const id of ids) {
        const node = document.getElementById(id);
        if (node === null) continue;
        if (node.getBoundingClientRect().top <= ACTIVE_OFFSET_PX) current = id;
      }

      setActiveId((previous) => (previous === current ? previous : current));
    }

    function schedule() {
      if (frame !== 0) return;
      frame = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [headingsKey]);

  if (headings.length === 0) return null;

  // Before the first scroll event the first heading is the current one.
  const currentId = activeId === "" ? firstId : activeId;

  return (
    <aside
      aria-label={TOC_TITLE}
      className="overflow-hidden rounded-card border border-border bg-surface shadow-card lg:sticky lg:top-24 lg:col-span-3 lg:col-start-10 lg:row-span-2 lg:row-start-1"
    >
      <div className="lg:flex lg:flex-col lg:gap-3 lg:p-card">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="focus-ring motion-fast flex min-h-11 w-full items-center justify-between gap-2 px-4 py-2.5 text-start text-foreground hover:bg-surface-notebook lg:hidden"
        >
          <span className="flex items-center gap-2">
            <OrderedListIcon className="size-5 shrink-0 text-primary" />
            <span className="text-title-md">{TOC_TITLE}</span>
          </span>
          <ChevronIcon
            direction={open ? "up" : "down"}
            className="size-5 shrink-0 text-muted-foreground"
          />
        </button>

        <h2 className="hidden border-b border-border pb-2 text-title-md text-foreground lg:block">
          {TOC_TITLE}
        </h2>

        <nav
          id={panelId}
          aria-label="بخش‌های مقاله"
          className={cn(
            "flex-col gap-1 border-t border-border bg-surface-notebook px-4 py-3 lg:flex lg:border-0 lg:bg-transparent lg:p-0",
            open ? "flex" : "hidden",
          )}
        >
          {headings.map((item) => {
            const active = item.id === currentId;

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                className={cn(
                  "focus-ring motion-fast flex min-h-11 items-center border-s-2 pe-2 text-start lg:min-h-0 lg:py-1",
                  item.depth === 0
                    ? "ps-4 text-label-md"
                    : "ps-6 text-body-sm",
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-primary",
                )}
              >
                {item.text}
              </a>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
