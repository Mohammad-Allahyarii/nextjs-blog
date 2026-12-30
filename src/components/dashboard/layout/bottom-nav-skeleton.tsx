import Skeleton from "@/src/components/ui/skeleton";

const PLACEHOLDERS = ["first", "second", "third", "fourth", "fifth"];
const CENTER_INDEX = 2;

/** Mirrors the floating glass bottom bar: 14px side gap, 16px bottom gap, 68px tall. */
export default function BottomNavSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="bottom-nav-glass pointer-events-none fixed start-3.5 end-3.5 bottom-[calc(16px+env(safe-area-inset-bottom))] z-40 h-bottom-bar rounded-chip border border-border p-1.5 shadow-card-hover lg:hidden"
    >
      <div className="grid h-full grid-cols-5 items-center">
        {PLACEHOLDERS.map((key, index) =>
          index === CENTER_INDEX ? (
            <Skeleton key={key} className="size-13.5 justify-self-center rounded-chip" />
          ) : (
            <div
              key={key}
              className="flex h-full min-w-0 flex-col items-center justify-center gap-0.5 px-1"
            >
              <Skeleton className="size-5.5 rounded-chip" />
              <Skeleton className="h-3.5 w-8" />
            </div>
          ),
        )}
      </div>
    </div>
  );
}
