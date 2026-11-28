"use client";

import { Button } from "@/src/components/common/Button";
import {
  MARKDOWN_TOOLBAR_ACTIONS,
  type MarkdownToolbarAction,
} from "@/src/lib/constants/markdown-toolbar.constants";

type MarkdownToolbarProps = {
  onAction: (action: MarkdownToolbarAction) => void;
  disabled?: boolean;
  imagePending?: boolean;
};

export default function MarkdownToolbar({
  onAction,
  disabled = false,
  imagePending = false,
}: MarkdownToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label="ابزار قالب‌بندی"
      className="flex w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-control border border-border bg-surface-muted p-1"
    >
      {MARKDOWN_TOOLBAR_ACTIONS.map((action) => (
        <Button
          key={action.id}
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          loading={action.kind === "image" && imagePending}
          onClick={() => onAction(action)}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}
