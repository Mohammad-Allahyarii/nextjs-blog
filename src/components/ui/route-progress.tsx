"use client";

import { ProgressProvider } from "@bprogress/next/app";
import type { ReactNode } from "react";

// The default left-to-right direction stays on purpose, even on RTL pages.
// shallowRouting stays off, so query-only navigations also show the bar.
export default function RouteProgress({ children }: { children: ReactNode }) {
  return (
    <ProgressProvider
      color="var(--primary)"
      height="3px"
      options={{ showSpinner: false }}
      delay={0}
    >
      {children}
    </ProgressProvider>
  );
}
