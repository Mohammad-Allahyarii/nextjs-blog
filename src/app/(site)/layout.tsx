import type { ReactNode } from "react";

import SiteShell from "@/src/components/site/site-shell";

// Header and footer wrap only the public routes in this group; the dashboard,
// auth and onboarding routes keep the bare root layout.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
