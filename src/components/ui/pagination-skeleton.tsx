import Skeleton from "@/src/components/ui/skeleton";

const ITEMS = [
  { key: "previous", width: "w-16" },
  { key: "first", square: true },
  { key: "second", square: true },
  { key: "third", square: true },
  { key: "next", width: "w-16" },
];

/** Reserves the height of the pagination row so the page does not jump. */
export default function PaginationSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <Skeleton className="h-4 w-40" />
      <div className="flex items-center justify-center gap-2">
        {ITEMS.map((item) => (
          <Skeleton
            key={item.key}
            className={
              item.square
                ? "size-11 shrink-0 lg:size-9"
                : `h-11 shrink-0 lg:h-9 ${item.width}`
            }
          />
        ))}
      </div>
    </div>
  );
}
