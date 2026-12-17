"use client";

import { useRouter } from "@bprogress/next/app";
import { usePathname } from "next/navigation";
import { useOptimistic, useState, useTransition } from "react";
import { toast } from "sonner";

import { setPostLikeAction } from "@/src/app/(site)/blog/actions";
import HeartIcon from "@/src/components/icons/heart-icon";
import { toPersianDigits } from "@/src/lib/utils/digits.utils";
import { buildAuthLoginPath } from "@/src/lib/utils/callback-path.utils";
import { cn } from "@/src/lib/utils/ui.utils";

const IDLE_LABEL = "پسندیدن";
const LIKED_LABEL = "پسندیده شد";
const GUEST_MESSAGE = "برای پسندیدن این مطلب وارد حساب کاربری‌ات شو.";
const LOGIN_LABEL = "ورود";
const GENERIC_ERROR_MESSAGE = "ثبت پسند انجام نشد. لطفاً دوباره تلاش کنید.";

type LikeButtonProps = {
  postId: string;
  liked: boolean;
  count: number;
  isGuest: boolean;
};

type LikeState = {
  liked: boolean;
  count: number;
};

/**
 * The only client part of the action bar, so the bar itself can stay a Server
 * Component. It shows the optimistic state while the action runs, then settles
 * on the state the server returned.
 */
export default function LikeButton({
  postId,
  liked,
  count,
  isGuest,
}: LikeButtonProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [base, setBase] = useState<LikeState>({ liked, count });
  const [shown, applyOptimistic] = useOptimistic<LikeState, boolean>(
    base,
    (current, next) => ({
      liked: next,
      // A stale base must never show a negative count.
      count: Math.max(0, current.count + (next ? 1 : -1)),
    }),
  );
  const [pending, startTransition] = useTransition();
  // Set once the action answers "unauthenticated", so later clicks skip the
  // round trip and only offer the login link.
  const [signedOut, setSignedOut] = useState(false);
  const isBlockedAsGuest = isGuest || signedOut;

  function showLoginToast() {
    toast(GUEST_MESSAGE, {
      action: {
        label: LOGIN_LABEL,
        onClick: () => router.push(buildAuthLoginPath(pathname)),
      },
    });
  }

  function handleClick() {
    // One request at a time: a second click while it runs is ignored.
    if (pending) return;

    if (isBlockedAsGuest) {
      showLoginToast();
      return;
    }

    const next = !shown.liked;

    startTransition(async () => {
      applyOptimistic(next);

      const result = await setPostLikeAction({ postId, liked: next });

      if (result.status === "ok") {
        setBase({ liked: result.liked, count: result.count });
        return;
      }

      if (result.status === "unauthenticated") {
        setSignedOut(true);
        showLoginToast();
        return;
      }

      toast.error("message" in result ? result.message : GENERIC_ERROR_MESSAGE);
    });
  }

  return (
    <button
      type="button"
      aria-pressed={shown.liked}
      aria-label={shown.liked ? "برداشتن پسند از این مقاله" : "پسندیدن این مقاله"}
      aria-busy={pending || undefined}
      onClick={handleClick}
      className={cn(
        // "inline-flex h-11 items-center gap-2 rounded-control bg-background px-2.5 text-body-sm font-medium text-foreground",
        // "motion-fast hover:bg-surface-muted focus-ring",
        // "sm:h-auto",
        // "px-3! py-1!"
        "inline-flex h-11 items-center justify-center gap-2 rounded-control bg-background px-2.5 text-body-sm text-foreground motion-fast hover:bg-surface-muted focus-ring sm:h-9 sm:px-3.5"
      )}
    >
      <HeartIcon
        filled={shown.liked}
        className={cn(
          "size-5 motion-fast",
          shown.liked ? "text-primary" : "text-muted-foreground",
        )}
      />
      <span>{shown.liked ? LIKED_LABEL : IDLE_LABEL}</span>
      <span
        className={cn(
          "rounded-chip text-label size-6 flex items-center justify-center",
          shown.liked
            ? "bg-primary-soft text-primary-soft-foreground"
            : "bg-surface-muted text-muted-foreground",
        )}
      >
        {toPersianDigits(String(shown.count))}
      </span>
    </button>
  );
}
