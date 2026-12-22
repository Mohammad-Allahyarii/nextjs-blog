import StatusPage from "@/src/components/common/status-page";

export default function DashboardNotFound() {
  return (
    <StatusPage
      embedded
      code="خطای ۴۰۴"
      title="صفحه پیدا نشد"
      description="این صفحه وجود ندارد یا جابه‌جا شده است."
      actions={[{ href: "/dashboard", label: "بازگشت به داشبورد" }]}
    />
  );
}
