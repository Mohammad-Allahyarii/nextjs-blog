import DashboardHomeSkeleton from "@/src/components/dashboard/home/dashboard-home-skeleton";

export default function Loading() {
  return (
    <div className="mx-auto flex w-full max-w-dashboard flex-col gap-section-dashboard px-gutter-dashboard py-6">
      <DashboardHomeSkeleton />
    </div>
  );
}
