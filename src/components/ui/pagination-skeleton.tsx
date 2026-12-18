import Skeleton from "@/src/components/ui/skeleton";

const ITEMS = [
  { key: "previous", width: "w-12" },
  { key: "first", width: "w-9" },
  { key: "second", width: "w-9" },
  { key: "third", width: "w-9" },
  { key: "next", width: "w-12" },
];

/** Reserves the height of the pagination row so the page does not jump. */
export default function PaginationSkeleton() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-1">
      {ITEMS.map((item) => (
        <Skeleton key={item.key} className={`h-9 ${item.width}`} />
      ))}
    </div>
  );
}
