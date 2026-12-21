"use client";

import { useSyncExternalStore } from "react";

import { formatPersianDayMonth } from "@/src/lib/utils/format-date";
import { tehranDayOf } from "@/src/lib/utils/tehran-day";

// The home page is cached, so the server must not bake its render date into the
// HTML. Server and first client render show no date, like the search dialog.
const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

type HomeNoteDateProps = {
  className?: string;
};

/**
 * Today's Solar Hijri day and month of the hero note card. It sits in a slot
 * that the header row already holds, so the card keeps its size before the
 * date appears after hydration.
 */
export default function HomeNoteDate({ className }: HomeNoteDateProps) {
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  if (!mounted) return null;

  const now = new Date();

  return (
    <time dateTime={tehranDayOf(now)} className={className}>
      {formatPersianDayMonth(now)}
    </time>
  );
}
