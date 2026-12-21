"use client";

import { useEffect, useRef } from "react";

/**
 * Thin reading progress bar fixed to the top of the viewport. It updates the
 * DOM node directly, so scrolling never re-renders the page.
 */
export default function ReadingProgress() {
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;

    function update() {
      frame = 0;
      const root = rootRef.current;
      const bar = barRef.current;
      if (root === null || bar === null) return;

      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio =
        scrollable <= 0
          ? 0
          : Math.min(1, Math.max(0, window.scrollY / scrollable));

      // RTL pages fill the bar from the inline-start (right) edge.
      bar.style.transform = `scaleX(${ratio})`;
      root.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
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
  }, []);

  return (
    <div
      ref={rootRef}
      role="progressbar"
      aria-label="پیشرفت مطالعه"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      className="fixed start-0 end-0 top-0 z-50 h-1 bg-border"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-right bg-primary"
        aria-hidden="true"
      />
    </div>
  );
}
