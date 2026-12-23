import DashboardHomeSkeleton from "@/src/components/dashboard/home/dashboard-home-skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col gap-section-dashboard px-gutter py-section-dashboard">
      <DashboardHomeSkeleton />
    </div>
  );
}
