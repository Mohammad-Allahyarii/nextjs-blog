import type { ReactNode } from "react";
import { Suspense } from "react";

import SiteBottomNav, {
  SiteBottomNavFallback,
} from "@/src/components/site/site-bottom-nav";
import SiteFooter from "@/src/components/site/site-footer";
import MotionProvider from "@/src/components/ui/motion-provider";
import SiteHeader from "@/src/components/site/site-header";


// The public shell shared by every public route: header, main content slot,
// footer and the mobile bottom bar. Reuse this instead of re-creating it.
export default function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <SiteFooter />
      <MotionProvider strict={false}>
        <Suspense fallback={<SiteBottomNavFallback />}>
          <SiteBottomNav />
        </Suspense>
      </MotionProvider>
    </>
  );
}
