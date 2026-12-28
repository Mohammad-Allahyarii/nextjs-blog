import TaxonomyContentSkeleton from "@/src/components/dashboard/taxonomy/taxonomy-content-skeleton";
import Skeleton from "@/src/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-5 w-64 max-w-full" />
        </div>
        <Skeleton className="h-control-md w-full max-lg:h-control-touch md:w-40" />
      </div>

      <TaxonomyContentSkeleton kind="category" />
    </div>
  );
}
