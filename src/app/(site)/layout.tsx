import type { ReactNode } from "react";
import { Suspense } from "react";

import SiteBottomNav, {
  SiteBottomNavFallback,
} from "@/src/components/site/site-bottom-nav";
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
      {/* usePathname() and useSession() suspend while the page prerenders, so
          the bar streams in over a static copy with no active state. */}
      <Suspense fallback={<SiteBottomNavFallback />}>
        <SiteBottomNav />
      </Suspense>
    </>
  );
}
