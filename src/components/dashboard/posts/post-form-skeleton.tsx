import Skeleton from "@/src/components/ui/skeleton";

export default function PostFormSkeleton() {
  return (
    <div aria-busy="true" className="flex w-full flex-col gap-grid">
      <Skeleton className="h-11 w-full" />

      <div className="flex flex-col gap-grid lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="flex flex-col gap-grid rounded-card border border-border bg-surface p-card md:p-featured">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="aspect-video w-full rounded-card" />
          <Skeleton className="h-80 w-full" />
        </div>

        <div className="flex flex-col gap-grid">
          <Skeleton className="h-64 w-full rounded-card" />
          <Skeleton className="h-52 w-full rounded-card" />
        </div>
      </div>
    </div>
  );
}
