import SiteShell from "@/src/components/site/site-shell";
import StatusPage, { HOME_ACTION } from "@/src/components/common/status-page";

export default function NotFound() {
  return (
    <SiteShell>
      <StatusPage
        embedded
        art="404"
        code="خطای ۴۰۴"
        title="این صفحه از دفترچه جا افتاده است"
        description="نشانی مورد نظر پیدا نشد؛ شاید این یادداشت جابه‌جا شده یا هنوز نوشته نشده باشد. می‌توانید عبارت دلخواهتان را جستجو کنید یا به خانه برگردید."
        search
        actions={[HOME_ACTION]}
      />
    </SiteShell>
  );
}
