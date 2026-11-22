import Skeleton from "@/src/components/ui/skeleton";

export default function Loading() {
  return (
    <div
      aria-busy="true"
      className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard"
    >
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}
