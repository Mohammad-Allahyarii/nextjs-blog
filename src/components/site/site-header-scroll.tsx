"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/src/lib/utils/ui.utils";

// The sentinel is out of the flow at the top of the document and as tall as the
// scroll distance that triggers the shrink. An observer on it replaces a scroll
// listener and reports the state at once, so a reload further down starts shrunk.
const SENTINEL_CLASS = "pointer-events-none absolute inset-x-0 top-0 h-6";

const HEADER_CLASS = "sticky top-0 z-50 transition-all duration-300 ease-in-out";

// The full border is always there, only its color and shape change, so the bar
// keeps one height and the page content never jumps. max-width is capped at
// 100% rather than left unset: a browser cannot interpolate from `none`, so the
// box would snap to the canvas width instead of easing into it. The background
// stays a solid surface token, with no blur.
const BOX_CLASS =
  "mx-auto w-full max-w-full border border-transparent border-b-border bg-surface transition-all duration-300 ease-in-out";

const SHRUNK_BOX_CLASS =
  "md:max-w-canvas md:translate-y-2 md:rounded-card md:border-border md:shadow-card-hover";

type SiteHeaderScrollProps = {
  children: ReactNode;
};

export default function SiteHeaderScroll({ children }: SiteHeaderScrollProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [isShrunk, setIsShrunk] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (sentinel === null) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsShrunk(!entry.isIntersecting);
    });
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className={SENTINEL_CLASS} />
      <header className={cn(HEADER_CLASS, isShrunk && "md:px-gutter")}>
        <div className={cn(BOX_CLASS, isShrunk && SHRUNK_BOX_CLASS)}>
          {children}
        </div>
      </header>
    </>
  );
}
