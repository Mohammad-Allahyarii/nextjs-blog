import type { Metadata } from "next";

import SiteShell from "@/src/components/site/site-shell";
import StatusPage, { HOME_ACTION } from "@/src/components/common/status-page";

// A 403 must never be indexed: it is a dead end for crawlers and visitors.
export const metadata: Metadata = {
  title: "دسترسی غیرمجاز",
  robots: { index: false, follow: false },
};

const Forbidden = () => {
  return (
    <SiteShell>
      <StatusPage
        embedded
        art="403"
        code="خطای ۴۰۳"
        title="اجازه‌ی دسترسی به این صفحه را ندارید."
        description="حساب شما به این بخش از میز کار دسترسی ندارد. اگر فکر می‌کنید اشتباهی رخ داده است، با مدیر سامانه تماس بگیرید."
        actions={[HOME_ACTION]}
      />
    </SiteShell>
  );
};

export default Forbidden;
