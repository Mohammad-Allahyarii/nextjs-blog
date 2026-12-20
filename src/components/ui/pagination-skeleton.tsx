import Skeleton from "@/src/components/ui/skeleton";

const ITEMS = [
  { key: "previous", width: "w-16" },
  { key: "first", width: "w-10" },
  { key: "second", width: "w-10" },
  { key: "third", width: "w-10" },
  { key: "next", width: "w-16" },
];

/** Reserves the height of the pagination row so the page does not jump. */
export default function PaginationSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <Skeleton className="h-5 w-40" />
      <div className="flex items-center justify-center gap-1.5">
        {ITEMS.map((item) => (
          <Skeleton key={item.key} className={`h-10 ${item.width}`} />
        ))}
      </div>
    </div>
  );
}
