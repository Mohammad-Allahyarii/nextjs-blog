import type { Metadata } from "next";
import StatusPage from "@/src/components/common/status-page";

// A 403 must never be indexed: it is a dead end for crawlers and visitors.
export const metadata: Metadata = {
  title: "دسترسی غیرمجاز",
  robots: { index: false, follow: false },
};

const Forbidden = () => {
  return (
    <StatusPage
      code="خطای ۴۰۳"
      title="اجازه‌ی دسترسی به این صفحه را ندارید."
      description="حساب شما به این بخش از میز کار دسترسی ندارد. اگر فکر می‌کنید اشتباهی رخ داده است، با مدیر سامانه تماس بگیرید."
      action={{ href: "/", label: "بازگشت به صفحه‌ی اصلی" }}
    />
  );
};

export default Forbidden;
