import type { ReactNode } from "react";

import SiteFooter from "@/src/components/site/site-footer";
import SiteHeader from "@/src/components/site/site-header";

// Header and footer wrap only the public routes in this group; the dashboard,
// auth and onboarding routes keep the bare root layout.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
    </>
  );
}
