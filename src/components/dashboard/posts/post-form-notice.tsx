import type { ReactNode } from "react";

import { cn } from "@/src/lib/utils/ui.utils";

type NoticeTone = "warning" | "danger" | "info";

const TONE_CLASSES: Record<NoticeTone, string> = {
  warning: "bg-warning-soft",
  danger: "bg-danger-soft",
  info: "bg-surface-muted",
};

type PostFormNoticeProps = {
  tone: NoticeTone;
  title: string;
  children: ReactNode;
};

export default function PostFormNotice({
  tone,
  title,
  children,
}: PostFormNoticeProps) {
  return (
    <div
      role="note"
      className={cn(
        "flex flex-col gap-1 rounded-card border border-border p-card",
        TONE_CLASSES[tone],
      )}
    >
      <p className="text-body-sm font-semibold text-foreground">{title}</p>
      <div className="text-body-sm text-foreground">{children}</div>
    </div>
  );
}
