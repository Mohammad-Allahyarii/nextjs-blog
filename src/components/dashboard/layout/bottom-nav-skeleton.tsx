import Skeleton from "@/src/components/ui/skeleton";

const PLACEHOLDERS = ["first", "second", "third", "fourth", "fifth"];
const CENTER_INDEX = 2;

export default function BottomNavSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed start-[14px] end-[14px] bottom-[calc(16px+env(safe-area-inset-bottom))] z-40 h-[68px] rounded-chip border border-border p-[6px] shadow-card-hover backdrop-blur-[18px] backdrop-saturate-[1.8] bg-[color-mix(in_srgb,var(--surface)_75%,transparent)] lg:hidden"
    >
      <div className="grid h-full grid-cols-5 items-center">
        {PLACEHOLDERS.map((key, index) =>
          index === CENTER_INDEX ? (
            <Skeleton key={key} className="size-[54px] justify-self-center rounded-chip" />
          ) : (
            <div
              key={key}
              className="flex h-full min-w-0 flex-col items-center justify-center gap-1 px-1"
            >
              <Skeleton className="size-[22px] rounded-chip" />
              <Skeleton className="h-3.5 w-8" />
            </div>
          ),
        )}
      </div>
    </div>
  );
}
