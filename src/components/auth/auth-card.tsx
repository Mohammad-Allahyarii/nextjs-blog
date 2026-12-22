import type { ReactNode } from "react";

import { cn } from "@/src/lib/utils/ui.utils";

type AuthCardProps = {
  children: ReactNode;
  /** The onboarding card is wider than the default auth card. */
  size?: "default" | "wide";
};

const SIZE_STYLES: Record<NonNullable<AuthCardProps["size"]>, string> = {
  default: "max-w-auth",
  wide: "max-w-xl",
};

export default function AuthCard({
  children,
  size = "default",
}: AuthCardProps) {
  return (
    <div
      className={cn(
        "w-full rounded-card border border-border bg-surface p-card shadow-card md:p-featured",
        SIZE_STYLES[size],
      )}
    >
      {children}
    </div>
  );
}
