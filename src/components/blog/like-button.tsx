"use client";

import HeartIcon from "@/src/components/icons/heart-icon";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const IDLE_LABEL = "پسندیدن";
const LIKED_LABEL = "پسندیده شد";

type LikeButtonProps = {
  liked: boolean;
  count: number;
  disabled?: boolean;
  pending?: boolean;
  onToggle?: () => void;
};

/**
 * The only client part of the action bar, so the bar itself can stay a Server
 * Component. It holds no state: the parent owns the like state and the count.
 */
export default function LikeButton({
  liked,
  count,
  disabled = false,
  pending = false,
  onToggle,
}: LikeButtonProps) {
  // A pending click must not fire twice, so it blocks the button like `disabled`.
  const blocked = disabled || pending;

  // TODO(logic): wire like toggle
  return (
    <button
      type="button"
      aria-pressed={liked}
      aria-label={liked ? "برداشتن پسند از این مقاله" : "پسندیدن این مقاله"}
      aria-busy={pending || undefined}
      disabled={blocked}
      onClick={onToggle}
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-control bg-background px-2.5 text-body-sm font-medium text-foreground",
        "motion-fast hover:bg-surface-muted focus-ring",
        "sm:h-auto sm:px-4 sm:py-2",
        pending && "cursor-progress opacity-60",
        disabled && !pending && "pointer-events-none opacity-50",
      )}
    >
      <HeartIcon
        filled={liked}
        className={cn(
          "size-5 motion-fast",
          liked ? "text-primary" : "text-muted-foreground",
        )}
      />
      <span>{liked ? LIKED_LABEL : IDLE_LABEL}</span>
      <span
        className={cn(
        "rounded-chip px-1.5 py-0.5 text-label",
          liked
            ? "bg-primary-soft text-primary-soft-foreground"
            : "bg-surface-muted text-muted-foreground",
        )}
      >
        {toPersianDigits(String(count))}
      </span>
    </button>
  );
}
